const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://abhishekkumar77337_db_user:3an6Rh00Xe3Oxnb3@cluster0.scb7est.mongodb.net/keynote_events?retryWrites=true&w=majority";

async function testConnection() {
    const client = new MongoClient(uri);
    try {
        console.log('🔄 Connecting to MongoDB Atlas...');
        await client.connect();
        console.log('✅ Connection successful!');
        console.log('📊 Connected to cluster:', client.options.servers[0].host);
        await client.close();
        console.log('🔒 Connection closed.');
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.log('\n🔍 Troubleshooting tips:');
        console.log('1. Check if your IP is whitelisted in MongoDB Atlas');
        console.log('2. Verify username and password are correct');
        console.log('3. Make sure the cluster is running');
    }
}

testConnection();