import mongoose from 'mongoose';

// Cache the connection so serverless (Vercel) invocations reuse it instead of reconnecting every request
let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
      .then((m) => {
        console.log("MongoDB connected successfully.");
        return m.connection;
      })
      .catch((error) => {
        connectionPromise = null; // allow retry on next request
        console.error("Error connecting to MongoDB:", error);
        throw error;
      });
  }

  return connectionPromise;
};

export default connectDB;
