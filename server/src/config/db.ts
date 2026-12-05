import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  mongoose.set('bufferCommands', false);
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn('MongoDB URI not configured — database features disabled.');
    return;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`MongoDB not connected — continuing without DB: ${error}`);
  }
};