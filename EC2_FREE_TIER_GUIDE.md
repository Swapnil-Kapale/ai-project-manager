# AWS EC2 Free Tier Deployment Guide for AI Project Manager

This guide provides step-by-step instructions to deploy the AI Project Manager application on **EC2** using **100% AWS Free Tier** eligible resources.

## 💰 Cost Breakdown

### Completely Free (12 months):
- ✅ EC2 t2.micro (750 hours/month)
- ✅ RDS db.t3.micro (750 hours/month)  
- ✅ 30 GB EBS storage
- ✅ S3 (5 GB + 20K GET + 2K PUT)
- ✅ Cognito (50K MAUs - forever free)
- ✅ VPC, Internet Gateway, Security Groups

### ❌ Removed to Avoid Charges:
- NAT Gateway (~$32-64/month)
- Multiple Availability Zones
- Extra EBS storage

**Total Monthly Cost: $0** (within free tier limits)

---

## Architecture Overview

```
Internet
    ↓
Internet Gateway
    ↓
Public Subnet
    ↓
EC2 Instance ←→ RDS Database
```

**Security Note**: RDS is in a public subnet but secured with strict security group rules (only EC2 can access).

---

## Step 1: Create VPC

### Simple VPC Setup

1. Go to **VPC Console**: https://console.aws.amazon.com/vpc/
2. Click **Create VPC**
3. **VPC settings**:
   - **Resources to create**: VPC only
   - **Name**: `ai-project-vpc`
   - **IPv4 CIDR block**: `10.0.0.0/16`
4. Click **Create VPC**

### Create Internet Gateway

1. Click **Internet Gateways** → **Create internet gateway**
2. **Name**: `ai-project-igw`
3. Click **Create**
4. Select the IGW → **Actions** → **Attach to VPC**
5. Select `ai-project-vpc`
6. Click **Attach**

### Create Public Subnet

1. Click **Subnets** → **Create subnet**
2. **VPC**: Select `ai-project-vpc`
3. **Subnet settings**:
   - **Name**: `ai-project-public-subnet`
   - **Availability Zone**: Choose any (e.g., us-east-1a)
   - **IPv4 CIDR block**: `10.0.1.0/24`
4. Click **Create subnet**

### Create Route Table

1. Click **Route Tables** → **Create route table**
2. **Name**: `ai-project-public-rt`
3. **VPC**: Select `ai-project-vpc`
4. Click **Create**
5. Select the route table → **Routes** tab → **Edit routes**
6. **Add route**:
   - **Destination**: `0.0.0.0/0`
   - **Target**: Internet Gateway → Select your IGW
7. Click **Save changes**
8. **Subnet associations** tab → **Edit subnet associations**
9. Select `ai-project-public-subnet`
10. Click **Save associations**

---

## Step 2: Security Groups

### Create EC2 Security Group

1. In VPC Console → **Security Groups**
2. Click **Create security group**
3. **Details**:
   - **Name**: `ai-project-ec2-sg`
   - **Description**: EC2 web server security group
   - **VPC**: `ai-project-vpc`
4. **Inbound rules**:
   - SSH: Port 22, Source: `My IP` (your current IP)
   - HTTP: Port 80, Source: `0.0.0.0/0`
   - HTTPS: Port 443, Source: `0.0.0.0/0`
5. **Outbound rules**: All traffic to `0.0.0.0/0`
6. Click **Create security group**
7. **Copy the Security Group ID** (e.g., `sg-xxxxx`)

### Create RDS Security Group

1. Click **Create security group**
2. **Details**:
   - **Name**: `ai-project-rds-sg`
   - **Description**: RDS database security group
   - **VPC**: `ai-project-vpc`
3. **Inbound rules**:
   - PostgreSQL: Port 5432, Source: **Custom** → Paste EC2 Security Group ID
4. **Outbound rules**: None needed
5. Click **Create security group**

---

## Step 3: RDS Database Setup

### Create DB Subnet Group

1. Go to **RDS Console**: https://console.aws.amazon.com/rds/
2. Click **Subnet groups** → **Create DB subnet group**
3. **Details**:
   - **Name**: `ai-project-db-subnet-group`
   - **Description**: Free tier subnet group
   - **VPC**: `ai-project-vpc`
4. **Add subnets**:
   - **Availability Zones**: Select us-east-1a
   - **Subnets**: Select `ai-project-public-subnet` (10.0.1.0/24)
   - Click **Add another AZ** (required minimum 2)
   - **Availability Zones**: Select us-east-1b
   - Create another subnet first if needed:
     - Go to VPC → Subnets → Create subnet
     - Name: `ai-project-public-subnet-2`
     - AZ: us-east-1b
     - CIDR: `10.0.2.0/24`
     - Don't forget to associate with your route table
   - Then select this second subnet
5. Click **Create**

### Create PostgreSQL Database

1. Go to **RDS Console** → **Create database**
2. **Engine**: PostgreSQL
3. **Templates**: **Free tier** ✅
4. **Settings**:
   - **DB instance identifier**: `ai-project-db`
   - **Master username**: `postgres`
   - **Master password**: Create a strong password (save it!)
5. **Instance configuration**:
   - **Instance class**: db.t3.micro (Free tier)
6. **Storage**: 20 GB (Free tier limit)
7. **Connectivity**:
   - **VPC**: `ai-project-vpc`
   - **DB subnet group**: `ai-project-db-subnet-group`
   - **Public access**: **Yes** ⚠️
   - **VPC security group**: Choose existing → `ai-project-rds-sg`
8. **Additional configuration**:
   - **Initial database name**: `ai_project_manager`
   - **Backup retention**: 1 day (minimum)
9. Click **Create database**
10. Wait for "Available" status (~10 minutes)
11. **Copy the Endpoint** (e.g., `ai-project-db.xxxx.us-east-1.rds.amazonaws.com`)

---

## Step 4: Launch EC2 Instance

1. Go to **EC2 Console**: https://console.aws.amazon.com/ec2/
2. Click **Launch Instance**
3. **Name**: `ai-project-server`
4. **AMI**: Ubuntu Server 22.04 LTS (Free tier eligible)
5. **Instance type**: **t2.micro** (Free tier) ✅
6. **Key pair**:
   - Create new key pair
   - Name: `ai-project-key`
   - Type: RSA, Format: .pem
   - Download and save
7. **Network settings**:
   - **VPC**: `ai-project-vpc`
   - **Subnet**: `ai-project-public-subnet`
   - **Auto-assign public IP**: **Enable**
   - **Security group**: Select existing → `ai-project-ec2-sg`
8. **Storage**: 8 GB gp3 (Free tier: up to 30 GB)
9. Click **Launch instance**
10. **Copy the Public IPv4 address**

---

## Step 5: Connect to EC2 and Install Dependencies

### SSH into EC2

```bash
chmod 400 ai-project-key.pem
ssh -i ai-project-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

### Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### Install Node.js v20

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node --version
npm --version
```

### Install PM2

```bash
sudo npm install -g pm2
```

### Install Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### Install Git

```bash
sudo apt install -y git
```

---

## Step 6: Deploy Application

### Clone Repository

```bash
cd ~
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
```

### Create Environment Variables

```bash
nano .env
```

Paste (update values):

```env
# Database - RDS Endpoint
DATABASE_URL="postgresql://postgres:YOUR_RDS_PASSWORD@YOUR_RDS_ENDPOINT:5432/ai_project_manager?schema=public"

# Auth
NEXTAUTH_SECRET="YOUR_32_CHAR_RANDOM_STRING"
NEXTAUTH_URL="http://YOUR_EC2_PUBLIC_IP"

# Cognito (Setup in next section)
COGNITO_CLIENT_ID=""
COGNITO_CLIENT_SECRET=""
COGNITO_ISSUER=""

# S3 (Setup in next section)
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_REGION="us-east-1"
AWS_S3_BUCKET_NAME=""
```

Generate NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

Save: Ctrl+X → Y → Enter

### Install Dependencies

```bash
npm install
```

### Setup Database Schema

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
pm2 start npm --name "ai-project" -- start
pm2 save
pm2 startup
```

Run the command PM2 outputs (starting with `sudo`).

---

## Step 7: Configure Nginx

### Edit Nginx Config

```bash
sudo nano /etc/nginx/sites-available/default
```

Replace contents with:

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    
    server_name _;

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

Save and test:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Update Environment

```bash
nano .env
```

Change `NEXTAUTH_URL` to:
```
NEXTAUTH_URL="http://YOUR_EC2_PUBLIC_IP"
```

Restart:
```bash
pm2 restart ai-project
```

Visit: `http://YOUR_EC2_PUBLIC_IP`

---

## Step 8: Setup Cognito (No Cost)

1. Go to **Cognito Console**
2. **Create user pool**
3. **Sign-in**: Email
4. **Security**: Password only (no MFA to save complexity)
5. **Message delivery**: Cognito email
6. **App integration**:
   - Name: `ai-project-client`
   - Generate client secret: Yes
7. **Create pool**
8. Copy:
   - User Pool ID
   - Client ID & Secret
   - Issuer: `https://cognito-idp.us-east-1.amazonaws.com/USER_POOL_ID`

Update `.env`:
```bash
nano ~/YOUR_REPO/.env
```

Add Cognito values and restart:
```bash
pm2 restart ai-project
```

---

## Step 9: Setup S3 (Free Tier)

1. **S3 Console** → **Create bucket**
2. **Name**: `ai-project-uploads-YOUR_UNIQUE_ID`
3. **Region**: us-east-1
4. **Block Public Access**: Enable
5. **Create bucket**

### Configure CORS

1. Bucket → **Permissions** → **CORS**
2. Paste:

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

### Create IAM User

1. **IAM Console** → **Users** → **Create user**
2. Name: `ai-project-s3`
3. **Permissions**: Attach `AmazonS3FullAccess`
4. **Create access key** → Application outside AWS
5. Copy Access Key ID & Secret

Update `.env` with S3 values and restart.

---

## Step 10: Monitoring

### View Logs

```bash
pm2 logs ai-project
```

### Monitor Process

```bash
pm2 monit
```

### Restart Application

```bash
pm2 restart ai-project
```

### Update Code

```bash
cd ~/YOUR_REPO
git pull
npm install
npm run build
pm2 restart ai-project
```

---

## Free Tier Limits & Warnings

### EC2 (12 months)
- ✅ 750 hours/month of t2.micro
- ⚠️ If you run more than 1 instance, you'll exceed free tier
- ⚠️ Stopped instances still count towards hours if EBS attached

### RDS (12 months)
- ✅ 750 hours/month of db.t3.micro
- ✅ 20 GB storage
- ⚠️ Automated backups count towards storage

### EBS (12 months)
- ✅ 30 GB of storage
- You're using: 8 GB (EC2) + 20 GB (RDS) = 28 GB ✅

### S3 (Forever)
- ✅ 5 GB storage
- ✅ 20,000 GET requests
- ✅ 2,000 PUT requests

### Data Transfer
- ✅ 100 GB/month outbound (regional)
- ⚠️ Exceeding = $0.09/GB

### Cognito (Forever)
- ✅ 50,000 MAUs completely free

---

## Cost After Free Tier (12 months)

| Service | Free Tier | After Free Tier |
|---------|-----------|-----------------|
| EC2 t2.micro | $0 | ~$8.50/month |
| RDS db.t3.micro | $0 | ~$15/month |
| EBS (28 GB) | $0 | ~$2.80/month |
| S3 (< 5GB) | $0 | ~$0.15/month |
| Cognito | Always Free | Always Free |
| **Total** | **$0** | **~$26.45/month** |

---

## Security Considerations

⚠️ **RDS in Public Subnet**: While the security group restricts access to only the EC2 instance, this is less secure than a private subnet. For production:
- Consider upgrading to private subnet with NAT Gateway
- Enable SSL/TLS for database connections
- Rotate credentials regularly

**Current Security Measures**:
- RDS only accepts connections from EC2 security group
- SSH restricted to your IP
- Application uses environment variables (not hardcoded secrets)

---

## Troubleshooting

### Can't connect to RDS
```bash
# Test from EC2
telnet YOUR_RDS_ENDPOINT 5432
```

If fails:
- Check RDS security group allows EC2 security group
- Verify RDS is "Available"
- Check VPC and subnet configuration

### Application won't start
```bash
pm2 logs ai-project
```

Common issues:
- Missing environment variables
- Database connection failed
- Build errors

### Out of memory
t2.micro has 1 GB RAM. If Node.js crashes:
```bash
# Reduce Node.js memory
node --max-old-space-size=768 node_modules/.bin/next start
```

Or upgrade to t3.small (not free tier).

---

## Maintenance Tips

1. **Monitor Free Tier Usage**: AWS Console → Billing → Free Tier
2. **Set Billing Alerts**: Create alarm for $1 threshold
3. **Stop When Not Using**: Stop EC2/RDS if testing intermittently
4. **Delete Snapshots**: RDS snapshots count towards storage
5. **Clean S3**: Delete old files to stay under 5 GB

---

This setup gives you a **completely free** AWS deployment for 12 months! 🎉
