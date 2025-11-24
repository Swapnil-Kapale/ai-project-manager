import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export function generateFileKey(issueId: string, filename: string, userId: string): string {
  const timestamp = Date.now();
  // Clean filename to avoid issues
  const cleanFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  return `uploads/${issueId}/${userId}/${timestamp}-${cleanFilename}`;
}

export async function generatePresignedUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  return await getSignedUrl(s3Client, command, { expiresIn: 3600 });
}

export { s3Client };
