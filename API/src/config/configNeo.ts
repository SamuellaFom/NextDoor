import dotenv from 'dotenv';

dotenv.config();

export interface Configuration {
  dbUri: string;
  dbPassword: string;
  dbUser: string;
}

const initConfig = (): Configuration => {
  const { URI, NEO_USERNAME, NEO_PASSWORD } = process.env;


  if (!URI || !NEO_PASSWORD || !NEO_USERNAME) {
    throw new Error('Missing required environment variables: NEO_USERNAME, NEO_PASSWORD, or URI');
  }

  return {
    dbUri: URI as string,
    dbPassword: NEO_PASSWORD as string,
    dbUser: NEO_USERNAME as string
  }
}

export const configNeo: Readonly<Configuration> = initConfig();