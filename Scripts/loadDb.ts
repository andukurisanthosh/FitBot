import { DataAPIClient } from "@datastax/astra-db-ts";
import { PuppeteerWebBaseLoader } from "@langchain/community/document_loaders/web/puppeteer";
import OpenAI from "openai";

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import "dotenv/config";

type similarityMetric = "dot_product" | "cosine" | "euclidean";

const {
    ASTRA_DB_NAMESPACE,
    ASTRA_DB_COLLECTION,
    ASTRA_DB_API_ENDPOINT,
    ASTRA_DB_APPLICATION_TOKEN,
    OPENAI_API_KEY
} = process.env;

const openai = new OpenAI({
    apiKey: OPENAI_API_KEY
});

const Data = [
    'https://en.wikipedia.org/wiki/Physical_fitness',
    'https://en.wikipedia.org/wiki/Gym',
    'https://en.wikipedia.org/wiki/Exercise',
    'https://en.wikipedia.org/wiki/Physical_activity'
]

const client = new DataAPIClient(ASTRA_DB_APPLICATION_TOKEN);
const DB = client.db(ASTRA_DB_API_ENDPOINT, { keyspace: ASTRA_DB_NAMESPACE });

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 512,
    chunkOverlap: 100
});

const createCollection = async (similarityMetric: similarityMetric = "dot_product") => {
    const res = await DB.createCollection(ASTRA_DB_COLLECTION, {
        vector: {
            dimension: 1536,
            metric: similarityMetric
        }
    });
    console.log("Collection created:", res);
}       

const loadData = async () => {
    const collection = await DB.collection(ASTRA_DB_COLLECTION);
    for await (const url of Data) {
        const content  = await scrapePage(url);
        const chunks = await splitter.splitText(content);
        for await (const chunk of chunks) {
            const embedding = await openai.embeddings.create({
                model: "text-embedding-3-small",
                input: chunk,
                encoding_format: "float"
            });

            const vector = embedding.data[0].embedding;

            const res = await collection.insertOne({
                $vector: vector,
                text: chunk
            });

            console.log("Inserted chunk:", res);
        }
    }
}

const scrapePage = async (url: string) => {
    const loader = new PuppeteerWebBaseLoader(url, {
        launchOptions: {
            headless: true,
        },
        gotoOptions: {
            waitUntil: "domcontentloaded"
        },
        evaluate:async (page, browser) => {
            const result = await page.evaluate(() => (document.body.innerText));
            await browser.close();
            return result;
        }
    })
    return (await loader.scrape())?.replace(/<[^>]*>/gm, "");
}

createCollection().then(() => loadData()) 