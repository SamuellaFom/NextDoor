import dotenv from 'dotenv';

dotenv.config();

export interface Configuration {
    dbUri: string;
}

const initConfig = (): Configuration => {
    const {
      MONGO_URI
    } = process.env;

    if (!MONGO_URI) {
        throw new Error("Missing environment variables: MONGO_URI");
    }

    return {
        dbUri: MONGO_URI
    };
};

export const configMongo: Readonly<Configuration> = initConfig();