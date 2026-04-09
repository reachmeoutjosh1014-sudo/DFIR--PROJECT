import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer = null;

export const connectDatabase = async () => {
  let mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: "dfir-platform"
      }
    });
    mongoUri = memoryServer.getUri();
    console.log("Started embedded MongoDB instance.");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(mongoUri);

  console.log("MongoDB connected successfully.");
};

export const disconnectDatabase = async () => {
  await mongoose.disconnect();

  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
