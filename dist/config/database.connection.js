import mongoose from 'mongoose';
const connectDB = async () => {
    try {
        if (process.env.MONGO_URI) {
            await mongoose.connect(process.env.MONGO_URI);
            console.log('MongoDB connected');
        }
        else {
            console.log('MongoDB URI not provided, using in-memory data');
        }
    }
    catch (error) {
        console.error('MongoDB connection error:', error);
        console.log('Server will continue with in-memory data storage');
        // Don't exit - allow server to run with in-memory data
    }
};
export { connectDB };
