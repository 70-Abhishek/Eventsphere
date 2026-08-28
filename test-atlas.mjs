import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from the project root
dotenv.config({ path: resolve(__dirname, '.env') });

const uri = process.env.MONGODB_URI;

console.log('🔍 Checking MongoDB connection...');
console.log('📝 MONGODB_URI exists:', !!uri);
if (uri) {
    // Hide password for security
    const maskedUri = uri.replace(/:[^:@]*@/, ':****@');
    console.log('📝 Using URI:', maskedUri);
}

async function testConnection() {
    if (!uri) {
        console.error('❌ MONGODB_URI not found in .env file');
        console.log('💡 Please check your .env file exists and has the correct URI');
        process.exit(1);
    }

    try {
        console.log('🔄 Attempting to connect to MongoDB Atlas...');
        
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
        });
        
        console.log('✅ SUCCESS! Connected to MongoDB Atlas!');
        console.log('📊 Database Name:', mongoose.connection.name);
        console.log('📍 Host:', mongoose.connection.host);
        console.log('🔢 Port:', mongoose.connection.port);
        
        // List collections
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📚 Collections:', collections.map(c => c.name).join(', ') || 'No collections yet');
        
        await mongoose.disconnect();
        console.log('🔒 Connection closed.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
        console.log('\n🔍 Troubleshooting:');
        console.log('1. Is your IP whitelisted in MongoDB Atlas?');
        console.log('   → Go to Atlas → Network Access → Add IP Address');
        console.log('2. Is the cluster running?');
        console.log('   → Check Atlas dashboard - should show "Running"');
        console.log('3. Are your credentials correct?');
        console.log(`   → Username: abhishekkumar77337_db_user`);
        console.log('4. Is the cluster address correct?');
        console.log('   → Should be: cluster0.scb7est.mongodb.net');
        process.exit(1);
    }
}

testConnection();