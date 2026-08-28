import { MongoClient } from 'mongodb';

const uri = "mongodb+srv://abhishekkumar77337_db_user:3an6Rh00Xe3Oxnb3@cluster0.scb7est.mongodb.net/keynote_events?retryWrites=true&w=majority";

async function testConnection() {
    const client = new MongoClient(uri);
    try {
        console.log('🔄 Connecting to MongoDB Atlas...');
        await client.connect();
        console.log('✅ SUCCESS! Connected to MongoDB Atlas!');
        console.log('📍 Cluster:', client.options.servers[0].host);
        await client.close();
        console.log('🔒 Connection closed.');
        return true;
    } catch (error) {
        console.error('❌ Failed:', error.message);
        console.log('\n🔍 Common issues:');
        console.log('1. IP not whitelisted → Check Atlas Network Access');
        console.log('2. Wrong password → Check your credentials');
        console.log('3. Cluster paused → Check Atlas dashboard');
        return false;
    }
}

testConnection();