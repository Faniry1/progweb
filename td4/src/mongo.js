
import { MongoClient } from 'mongodb';

process.loadEnvFile('.env');

const DABASE_NAME = process.env.DABASE_NAME || 'M2WEB';
const collection  = process.env.COLLECTION  || 'contacts';
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';

async function printAllContacts(collection) {
    const results = await collection.find().toArray();
    for (const result of results) {
        console.log(`Contact : ${result.name} is ${result.age}`);
    }
}

async function main() {
    let client;
    try {
        console.log('Trying to connect...')
        const client = new MongoClient(MONGO_URL);        
        const db = client.db(DABASE_NAME);
        console.log("Successfully connected to MongoDB.");
        const contacts = db.collection(collection);
        await client.connect();
        await printAllContacts(contacts);
    } catch (e) {
        console.error(e)
    } finally {
        if (client) {
            client.close();
        }
    }
}

main();
