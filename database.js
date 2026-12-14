import { MongoClient } from 'mongodb';

// These credentials match the local demo users created by mongo-init.js.
export async function connectLinks(role) {
  const localUri = `mongodb://${role}:local-${role}@127.0.0.1:27018/shortener`;
  const client = new MongoClient(process.env.MONGODB_URI || localUri, {
    serverSelectionTimeoutMS: 5000
  });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || undefined);
    await db.command({ ping: 1 });
    return { client, links: db.collection('links') };
  } catch (error) {
    await client.close();
    throw error;
  }
}
