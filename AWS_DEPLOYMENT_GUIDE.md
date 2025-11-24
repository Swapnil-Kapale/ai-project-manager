# AWS Deployment Guide for AI Project Manager

This guide provides step-by-step instructions to deploy the AI Project Manager application to AWS using **Amplify**, **RDS (PostgreSQL)**, **Cognito**, and **S3**.

## Prerequisites
-   AWS Account
-   GitHub Repository with the project code
-   AWS CLI installed and configured (optional but recommended)

---

## Step 1: Database Setup (AWS RDS)

### Create PostgreSQL Database

1.  Go to the **Amazon RDS Console**: https://console.aws.amazon.com/rds/
2.  Click **Create database**
3.  **Choose a database creation method**: Standard create
4.  **Engine options**: PostgreSQL
5.  **Templates**: Free tier (if eligible) or Dev/Test
6.  **Settings**:
    -   **DB instance identifier**: `ai-project-manager-db`
    -   **Master username**: `postgres`
    -   **Master password**: Create a strong password (save this!)
7.  **DB instance class**: `db.t3.micro` (free tier eligible)
8.  **Storage**: Keep defaults (20 GB)
9.  **Connectivity**:
    -   **Public access**: **Yes** (for initial setup - can restrict later)
    -   **VPC security group**: Create new
        -   Name: `ai-project-manager-db-sg`
10. **Additional configuration**:
    -   **Initial database name**: `postgres`
11. Click **Create database**
12. **Wait** for status to become "Available" (~5-10 minutes)

### Configure Security Group

1.  Go to **EC2 Console** > **Security Groups**
2.  Find the security group created for your RDS instance
3.  **Edit inbound rules** > **Add rule**:
    -   **Type**: PostgreSQL
    -   **Port**: 5432
    -   **Source**: `0.0.0.0/0` (for testing) or your IP address
    -   **Description**: Allow PostgreSQL access
4.  Save rules

### Get Connection Details

1.  In RDS Console, click on your database instance
2.  **Note the Endpoint** (e.g., `ai-project-manager-db.xxxx.us-east-1.rds.amazonaws.com`)
3.  **Format your connection string**:
    ```
    postgresql://postgres:YOUR_PASSWORD@YOUR_ENDPOINT:5432/postgres?schema=public
    ```

---

## Step 2: Authentication Setup (AWS Cognito)

### Create User Pool

1.  Go to **Amazon Cognito Console**: https://console.aws.amazon.com/cognito/
2.  Click **Create user pool**
3.  **Configure sign-in experience**:
    -   **Provider types**: Cognito user pool
    -   **Cognito user pool sign-in options**: Email
    -   Click **Next**
4.  **Configure security requirements**:
    -   **Password policy**: Keep defaults
    -   **Multi-factor authentication**: Optional (No MFA for now)
    -   **User account recovery**: Email only
    -   Click **Next**
5.  **Configure sign-up experience**:
    -   Keep defaults
    -   Click **Next**
6.  **Configure message delivery**:
    -   **Email provider**: Send email with Cognito
    -   Click **Next**
7.  **Integrate your app**:
    -   **User pool name**: `ai-project-manager-users`
    -   **Hosted authentication pages**: Not selected
    -   **Initial app client**:
        -   **App client name**: `ai-project-manager-client`
        -   **Client secret**: Generate a client secret (check the box)
        -   **Authentication flows**: ALLOW_USER_PASSWORD_AUTH, ALLOW_REFRESH_TOKEN_AUTH
    -   Click **Next**
8.  **Review and create** > Click **Create user pool**

### Get Cognito Details

1.  Click on your newly created user pool
2.  **Note the values**:
    -   **User Pool ID** (e.g., `us-east-1_xxxxxx`)
    -   Go to **App integration** tab > **App clients**
    -   Click on your app client
    -   **Note**:
        -   **Client ID**
        -   **Client secret** (click "Show client secret")
3.  **Issuer URL** format:
    ```
    https://cognito-idp.REGION.amazonaws.com/USER_POOL_ID
    ```
    Example: `https://cognito-idp.us-east-1.amazonaws.com/us-east-1_abc123`

---

## Step 3: File Storage Setup (AWS S3)

### Create S3 Bucket

1.  Go to **Amazon S3 Console**: https://console.aws.amazon.com/s3/
2.  Click **Create bucket**
3.  **Bucket name**: Choose a unique name (e.g., `ai-project-manager-uploads-123`)
4.  **Region**: Same as your RDS/Cognito (e.g., `us-east-1`)
5.  **Object Ownership**: ACLs disabled (recommended)
6.  **Block Public Access**: Check "Block all public access" (we use presigned URLs)
7.  **Bucket Versioning**: Disabled
8.  **Default encryption**: Enable (SSE-S3)
9.  Click **Create bucket**

### Configure CORS

1.  Click on your bucket
2.  Go to **Permissions** tab
3.  Scroll to **Cross-origin resource sharing (CORS)**
4.  Click **Edit**
5.  Paste the following JSON:
    ```json
    [
        {
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["PUT", "POST", "GET"],
            "AllowedOrigins": ["*"],
            "ExposeHeaders": ["ETag"]
        }
    ]
    ```
6.  Click **Save changes**

### Create IAM User for S3 Access

1.  Go to **IAM Console**: https://console.aws.amazon.com/iam/
2.  Click **Users** > **Create user**
3.  **User name**: `ai-project-manager-s3-user`
4.  Click **Next**
5.  **Permissions options**: Attach policies directly
6.  Search and select: `AmazonS3FullAccess`
    -   *(For production, create a custom policy with access only to your bucket)*
7.  Click **Next** > **Create user**
8.  Click on the user you just created
9.  Go to **Security credentials** tab
10. Click **Create access key**
11. **Use case**: Application running outside AWS
12. Click **Next** > **Create access key**
13. **IMPORTANT**: **Copy and save** both:
    -   **Access Key ID**
    -   **Secret Access Key**
14. Click **Done**

---

## Step 4: Deploy with AWS Amplify

### Connect Repository

1.  Go to **AWS Amplify Console**: https://console.aws.amazon.com/amplify/
2.  Click **Create new app** > **Host web app**
3.  **Source code provider**: GitHub
4.  Click **Authorize** and grant AWS Amplify access to your GitHub
5.  **Select repository**: Choose your repository
6.  **Select branch**: `main` (or your default branch)
7.  Click **Next**

### Configure Build Settings

1.  **App name**: `ai-project-manager`
2.  **Build settings**: Amplify should auto-detect `amplify.yml`
3.  Click **Advanced settings** to expand

### Add Environment Variables

Add the following environment variables:

| Key | Value |
| --- | ----- |
| `DATABASE_URL` | Your RDS connection string from Step 1 |
| `NEXTAUTH_SECRET` | Generate a random 32+ character string |
| `NEXTAUTH_URL` | Leave blank for now (will update after deployment) |
| `COGNITO_CLIENT_ID` | From Step 2 |
| `COGNITO_CLIENT_SECRET` | From Step 2 |
| `COGNITO_ISSUER` | From Step 2 |
| `AWS_ACCESS_KEY_ID` | From Step 3 |
| `AWS_SECRET_ACCESS_KEY` | From Step 3 |
| `AWS_REGION` | Your region (e.g., `us-east-1`) |
| `AWS_S3_BUCKET_NAME` | Your bucket name from Step 3 |

**To generate NEXTAUTH_SECRET**, run this locally:
```bash
openssl rand -base64 32
```

4.  Click **Next**
5.  **Review** all settings
6.  Click **Save and deploy**

### Wait for Deployment

1.  Amplify will start building your app
2.  Wait for the build to complete (~5-10 minutes)
3.  Once complete, you'll see a **Domain** URL (e.g., `https://main.xxxxx.amplifyapp.com`)

### Update NEXTAUTH_URL

1.  Copy the Amplify domain URL
2.  Go to **App settings** > **Environment variables**
3.  **Edit** the `NEXTAUTH_URL` variable
4.  Set value to your Amplify URL (e.g., `https://main.xxxxx.amplifyapp.com`)
5.  Click **Save**
6.  Amplify will automatically redeploy

---

## Step 5: Initialize Database Schema

You need to push the Prisma schema to your RDS database.

### Option A: From Local Machine

1.  Update your local `.env` file with the RDS `DATABASE_URL`
2.  Run:
    ```bash
    npx prisma db push
    ```
3.  Verify the schema was created:
    ```bash
    npx prisma studio
    ```

### Option B: Add to Build Process (Recommended)

1.  Update `amplify.yml`:
    ```yaml
    version: 1
    frontend:
      phases:
        preBuild:
          commands:
            - npm ci
        build:
          commands:
            - npx prisma generate
            - npx prisma db push --accept-data-loss
            - npm run build
      artifacts:
        baseDirectory: .next
        files:
          - '**/*'
      cache:
        paths:
          - node_modules/**/*
    ```
2.  Commit and push this change
3.  Amplify will automatically redeploy and push the schema

---

## Step 6: Test Your Deployment

1.  Visit your Amplify URL
2.  Try to register a new user
3.  Login with your credentials
4.  Create a project
5.  Create an issue
6.  Upload a file attachment

---

## Troubleshooting

### Build Fails
-   **Check Amplify build logs** in the console
-   Verify all environment variables are set correctly
-   Ensure `amplify.yml` is valid YAML

### Database Connection Error
-   Verify RDS security group allows inbound traffic on port 5432
-   Check `DATABASE_URL` format is correct
-   Test connection locally first

### Authentication Error
-   Ensure `NEXTAUTH_URL` matches your Amplify domain exactly
-   Verify Cognito credentials are correct
-   Check Cognito app client has "ALLOW_USER_PASSWORD_AUTH" enabled

### File Upload Error
-   Verify S3 CORS configuration
-   Check IAM user has S3 permissions
-   Ensure AWS credentials are correct

---

## Security Best Practices (Production)

1.  **RDS**:
    -   Set Public Access to **No**
    -   Use AWS VPC and private subnets
    -   Restrict security group to only Amplify IP ranges

2.  **S3**:
    -   Create IAM policy scoped to your bucket only
    -   Use S3 bucket policies for additional security
    -   Enable S3 access logs

3.  **Cognito**:
    -   Enable MFA for users
    -   Configure advanced security features
    -   Set up custom domain for auth

4.  **Amplify**:
    -   Set up custom domain
    -   Enable SSL/TLS
    -   Configure WAF for DDoS protection

---

## Next Steps

-   Set up a custom domain
-   Configure email service (SES) for Cognito
-   Set up CloudWatch monitoring
-   Configure automated backups for RDS
-   Set up CI/CD with GitHub Actions
