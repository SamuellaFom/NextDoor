import dotenv from 'dotenv';

dotenv.config();

export interface Configuration {
  accessKey: string;
  secretAccessKey: string;
  region: string;
  bucketName: string
}

const initConfig = (): Configuration => {
  const { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, REGION, BUCKET_NAME } = process.env;


  if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !REGION || !BUCKET_NAME) {
    throw new Error('Missing required environment variables: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, REGION or BUCKET_NAME');
  }

  return {
    accessKey: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
    region: REGION,
    bucketName: BUCKET_NAME
  }
}


export const configAws: Readonly<Configuration> = initConfig();