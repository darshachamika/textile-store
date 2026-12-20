import { MongoClient } from "mongodb"

export async function database(){
  if(!process.env.MONGODB_URI) throw Error("Set MONGODB_URI in .env.local")
  const client = globalThis.storeClient ??= new MongoClient(process.env.MONGODB_URI,{
    serverSelectionTimeoutMS:5000,maxPoolSize:10
  })
  return client.db(process.env.MONGODB_DB || "textile_store")
}
