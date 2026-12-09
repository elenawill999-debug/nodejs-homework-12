import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const client = new MongoClient(process.env.MONGO_URI);

export async function connectDB() {
    try {
        await client.connect();

        const db = client.db(process.env.DB_NAME);

        await db.command({ ping: 1 });

        console.log('Connected to MongoDB successfully');

        return db;
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        throw error;
    }
}