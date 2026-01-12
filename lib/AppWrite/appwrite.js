import { Client, Databases, Account, Storage, Functions } from "appwrite";

const client = new Client();
client
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject("66a136f100045107bbbd") // Replace with your project ID
 // .setPlatform('com.blockchain');


export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export const functions = new Functions(client);

