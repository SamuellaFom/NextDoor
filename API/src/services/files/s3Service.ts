import { PutObjectCommand, DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { configAws } from "../../config/configAws";
import { v4 as uuidv4 } from "uuid";

const S3client = new S3Client(
  {
    region: configAws.region,
    credentials: {
      accessKeyId: configAws.accessKey,
      secretAccessKey: configAws.secretAccessKey,
    },
  }
);

interface UploadFileParams {
  file: Express.Multer.File,
  folder: string;
  allowedTypes?: string[];
}

export async function uploadFile({
  file,
  folder,
  allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'],
}: UploadFileParams): Promise<string> {
  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error("Unauthorized file type");
  }

  const extension = file.originalname.split('.').pop();
  const fileName = `${folder}/${uuidv4()}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: configAws.bucketName,
    Key: fileName,
    Body: file.buffer,
    ContentType: file.mimetype,
    ACL: 'public-read-write',
  });

  await S3client.send(command);

  const fileUrl = `https://${configAws.bucketName}.s3.${configAws.region}.amazonaws.com/${fileName}`;
  return fileUrl;
}

/* export async function deleteFile(key: string): Promise<boolean> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: key,
    });

    await S3client.send(command);
    return true;
  } catch (error) {
    console.error("Error deleting S3 file: ", error);
    throw new Error("Unable to delete file");
  }
} */