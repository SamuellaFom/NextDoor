import mongoose from 'mongoose';
import { configMongo } from '../../config/configMongo';

export const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(configMongo.dbUri, {
      retryWrites: true,
    });

    console.log("MongoDB successfully connected!");
  } catch (error) {

    if (error instanceof Error) {
      console.error("MongoDB connection error:", error.message);
    } else {
      console.error("MongoDB connection error:", error);
    }
    throw new Error("Failed to connect to MongoDB");
  }
};