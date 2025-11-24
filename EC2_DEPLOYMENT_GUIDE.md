# AWS EC2 Deployment Guide for AI Project Manager

This guide provides step-by-step instructions to deploy the AI Project Manager application on **EC2** with a proper VPC architecture, including RDS in a private subnet.

## Architecture Overview

```
Internet
    ↓
Internet Gateway
    ↓
Public Subnet (EC2)
    ↓
NAT Gateway
    ↓
Private Subnet (RDS)
```

---

## Step 1: VPC and Network Setup

### Create VPC

1. Go to **VPC Console**: https://console.aws.amazon.com/vpc/
2. Click **Create VPC**
3. **VPC settings**:
   - **Resources to create**: VPC and more
   - **Name tag**: `ai-project-manager-vpc`
   - **IPv4 CIDR block**: `10.0.0.0/16`
   - **Number of Availability Zones**: 2
   - **Number of public subnets**: 2
   - **Number of private subnets**: 2
   - **NAT gateways**: 1 per AZ
   - **VPC endpoints**: None
4. Click **Create VPC**

This will automatically create:
- VPC
- 2 Public Subnets (10.0.0.0/24, 10.0.1.0/24)
- 2 Private Subnets (10.0.128.0/24, 10.0.129.0/24)
- Internet Gateway
- NAT Gateways
- Route Tables

---

## Step 2: Security Groups

### Create EC2 Security Group

1. In VPC Console, go to **Security Groups**
2. Click **Create security group**
3. **Details**:
   - **Name**: `ai-project-manager-ec2-sg`
   - **Description**: Security group for EC2 web server
   - **VPC**: Select your VPC
4. **Inbound rules**:
   - **SSH**: Port 22, Source: Your IP (for management)
   - **HTTP**: Port 80, Source: 0.0.0.0/0
   - **HTTPS**: Port 443, Source: 0.0.0.0/0
   - **Custom TCP**: Port 3000, Source: 0.0.0.0/0 (for testing)
5. **Outbound rules**: Keep default (all traffic)
6. Click **Create security group**

### Create RDS Security Group

1. Click **Create security group**
2. **Details**:
   - **Name**: `ai-project-manager-rds-sg`
   - **Description**: Security group for RDS database
   - **VPC**: Select your VPC
3. **Inbound rules**:
   - **PostgreSQL**: Port 5432, Source: `ai-project-manager-ec2-sg` (select the EC2 security group)
4. **Outbound rules**: Keep default
5. Click **Create security group**

---

## Step 3: RDS Database Setup

### Create PostgreSQL Database

1. Go to **RDS Console**: https://console.aws.amazon.com/rds/
2. Click **Create database**
3. **Engine options**: PostgreSQL (Latest version)
4. **Templates**: Free tier (for testing) or Production
5. **Settings**:
   - **DB instance identifier**: `ai-project-manager-db`
   - **Master username**: `postgres`
   - **Master password**: Create a strong password
6. **Instance configuration**:
   - **Instance class**: `db.t3.micro` (free tier)
7. **Storage**: 20 GB
8. **Connectivity**:
   - **VPC**: Select your VPC
   - **Subnet group**: Create new (select private subnets)
   - **Public access**: **No**
   - **VPC security group**: Choose existing > Select `ai-project-manager-rds-sg`
9. **Additional configuration**:
   - **Initial database name**: `ai_project_manager`
10. Click **Create database**
11. Wait for status "Available"
12. **Note the Endpoint** (e.g., `ai-project-manager-db.xxxx.us-east-1.rds.amazonaws.com`)

---

## Step 4: EC2 Instance Setup

### Launch EC2 Instance

1. Go to **EC2 Console**: https://console.aws.amazon.com/ec2/
2. Click **Launch Instance**
3. **Name**: `ai-project-manager-server`
4. **Application and OS Images**:
   - **AMI**: Ubuntu Server 22.04 LTS (Free tier eligible)
5. **Instance type**: `t2.micro` (free tier) or `t3.small` (recommended)
6. **Key pair**:
   - Click **Create new key pair**
   - **Name**: `ai-project-manager-key`
   - **Type**: RSA
   - **Format**: .pem (for Mac/Linux) or .ppk (for Windows/PuTTY)
   - Download and save the key file
7. **Network settings**:
   - **VPC**: Select your VPC
   - **Subnet**: Select a **public subnet**
   - **Auto-assign public IP**: Enable
   - **Firewall (security groups)**: Select existing > `ai-project-manager-ec2-sg`
8. **Configure storage**: 20 GB gp3
9. Click **Launch instance**
10. Wait for instance state: "Running"
11. **Note the Public IPv4 address**

### Connect to EC2

```bash
chmod 400 ai-project-manager-key.pem
ssh -i ai-project-manager-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

---

## Step 5: Install Dependencies on EC2

### Update System

```bash
sudo apt update
sudo apt upgrade -y
```

### Install Node.js (v20)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node --version  # Verify installation
npm --version
```

### Install PM2 (Process Manager)

```bash
sudo npm install -g pm2
```

### Install Nginx (Reverse Proxy)

```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Install Git

```bash
sudo apt install -y git
```

---

## Step 6: Deploy Application

### Clone Repository

```bash
cd /home/ubuntu
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
```

### Create Environment File

```bash
nano .env
```

Paste the following (update with your values):

```env
# Database (RDS Private Endpoint)
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@YOUR_RDS_ENDPOINT:5432/ai_project_manager?schema=public"

# Authentication
NEXTAUTH_SECRET="YOUR_RANDOM_32_CHAR_STRING"
NEXTAUTH_URL="http://YOUR_EC2_PUBLIC_IP:3000"

# AWS Cognito
COGNITO_CLIENT_ID="YOUR_COGNITO_CLIENT_ID"
COGNITO_CLIENT_SECRET="YOUR_COGNITO_CLIENT_SECRET"
COGNITO_ISSUER="https://cognito-idp.us-east-1.amazonaws.com/YOUR_USER_POOL_ID"

# AWS S3
AWS_ACCESS_KEY_ID="YOUR_ACCESS_KEY"
AWS_SECRET_ACCESS_KEY="YOUR_SECRET_KEY"
AWS_REGION="us-east-1"
AWS_S3_BUCKET_NAME="YOUR_BUCKET_NAME"
```

Save and exit (Ctrl+X, Y, Enter)

### Install Dependencies

```bash
npm install
```

### Setup Database

```bash
npx prisma generate
npx prisma db push
```

### Build Application

```bash
npm run build
```

### Start with PM2

```bash
pm2 start npm --name "ai-project-manager" -- start
pm2 save
pm2 startup
```

Copy and run the command that PM2 outputs.

### Test Application

```bash
curl http://localhost:3000
```

Visit `http://YOUR_EC2_PUBLIC_IP:3000` in your browser.

---

## Step 7: Configure Nginx as Reverse Proxy

### Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/ai-project-manager
```

Paste:

```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN_OR_IP;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Enable Site

```bash
sudo ln -s /etc/nginx/sites-available/ai-project-manager /etc/nginx/sites-enabled/
sudo nginx -t  # Test configuration
sudo systemctl reload nginx
```

### Update NEXTAUTH_URL

```bash
cd /home/ubuntu/YOUR_REPO
nano .env
```

Change:
```
NEXTAUTH_URL="http://YOUR_EC2_PUBLIC_IP"
```

Restart application:
```bash
pm2 restart ai-project-manager
```

Now visit `http://YOUR_EC2_PUBLIC_IP` (port 80).

---

## Step 8: Set Up Cognito and S3

Follow **Steps 2 and 3** from the Amplify guide:
- [Step 2: Authentication Setup (Cognito)](#step-2-authentication-setup-aws-cognito)
- [Step 3: File Storage Setup (S3)](#step-3-file-storage-setup-aws-s3)

Update CORS in S3 to include your EC2 public IP:
```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["PUT", "POST", "GET"],
        "AllowedOrigins": ["http://YOUR_EC2_PUBLIC_IP"],
        "ExposeHeaders": ["ETag"]
    }
]
```

---

## Step 9: (Optional) Set Up SSL with Let's Encrypt

### Prerequisites
- A domain name pointing to your EC2 public IP
- Port 443 open in security group

### Install Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
```

### Obtain SSL Certificate

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Follow the prompts. Certbot will automatically configure Nginx for HTTPS.

### Update Environment

```bash
nano .env
```

Change:
```
NEXTAUTH_URL="https://yourdomain.com"
```

```bash
pm2 restart ai-project-manager
```

### Auto-Renewal

```bash
sudo certbot renew --dry-run  # Test renewal
```

Certbot automatically sets up a cron job for renewal.

---

## Step 10: Monitoring and Maintenance

### View Application Logs

```bash
pm2 logs ai-project-manager
```

### Monitor Application

```bash
pm2 monit
```

### Restart Application

```bash
pm2 restart ai-project-manager
```

### Update Application

```bash
cd /home/ubuntu/YOUR_REPO
git pull
npm install
npm run build
pm2 restart ai-project-manager
```

---

## Troubleshooting

### Can't Connect to RDS from EC2
- Verify RDS security group allows inbound from EC2 security group
- Check RDS is in private subnet
- Test connection: `telnet YOUR_RDS_ENDPOINT 5432`

### Application Won't Start
- Check logs: `pm2 logs`
- Verify all environment variables are set
- Check Node.js version: `node --version`

### Nginx 502 Bad Gateway
- Check if Next.js is running: `pm2 status`
- Verify port 3000 is listened: `sudo netstat -tlnp | grep 3000`
- Check Nginx config: `sudo nginx -t`

### Database Connection Issues
- Ensure EC2 and RDS are in the same VPC
- Verify security group rules
- Check DATABASE_URL format

---

## Security Best Practices

1. **Restrict SSH Access**: Update EC2 security group to allow SSH only from your IP
2. **Use IAM Roles**: Instead of access keys, attach IAM role to EC2 for S3 access
3. **Enable CloudWatch**: Monitor EC2 and RDS metrics
4. **Automated Backups**: Enable automated RDS backups
5. **Restrict RDS**: Ensure RDS is in private subnet with no public access
6. **Use HTTPS**: Always use SSL/TLS in production
7. **Update Regularly**: Keep system and packages updated

---

## Cost Optimization

- Use **t3.micro** instead of t2.micro (better performance, similar cost)
- Consider **Reserved Instances** for long-term (1-3 year) deployments
- Use **EBS snapshots** for backups instead of full instances
- Monitor with **AWS Cost Explorer**
- Set up **billing alerts**

---

## Next Steps

- Set up custom domain with Route 53
- Configure CloudWatch alarms
- Set up automated backups
- Implement CI/CD with GitHub Actions
- Add monitoring with CloudWatch or DataDog
- Configure WAF for security
