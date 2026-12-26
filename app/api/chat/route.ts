import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, type UIMessage } from 'ai';
import OpenAIClient from 'openai';
import { DataAPIClient } from '@datastax/astra-db-ts';

type ChatRequestBody = {
  messages?: UIMessage[];
};

export async function POST(request: Request) {
  const {
    ASTRA_DB_NAMESPACE,
    ASTRA_DB_COLLECTION,
    ASTRA_DB_API_ENDPOINT,
    ASTRA_DB_APPLICATION_TOKEN,
    OPENAI_API_KEY,
  } = process.env;

  const missingSettings = [
    ['OPENAI_API_KEY', OPENAI_API_KEY],
    ['ASTRA_DB_COLLECTION', ASTRA_DB_COLLECTION],
    ['ASTRA_DB_API_ENDPOINT', ASTRA_DB_API_ENDPOINT],
    ['ASTRA_DB_APPLICATION_TOKEN', ASTRA_DB_APPLICATION_TOKEN],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missingSettings.length > 0) {
    console.error('Chat route is missing environment variables:', missingSettings.join(', '));
    return Response.json(
      { error: `Missing required environment variables: ${missingSettings.join(', ')}` },
      { status: 500 },
    );
  }

  const body = (await request.json()) as ChatRequestBody;
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json(
      { error: 'A non-empty messages array is required.' },
      { status: 400 },
    );
  }

  const latestUserMessage = [...messages]
    .reverse()
    .find((message) => message.role === 'user');
  const prompt = latestUserMessage?.parts
    .flatMap((part) => (part.type === 'text' ? [part.text] : []))
    .join('');

  if (!prompt?.trim()) {
    return Response.json(
      { error: 'The latest user message must contain text.' },
      { status: 400 },
    );
  }

  try {
    const embeddingClient = new OpenAIClient({ apiKey: OPENAI_API_KEY! });
    const embedding = await embeddingClient.embeddings.create({
      model: 'text-embedding-3-small',
      input: prompt,
      encoding_format: 'float',
    });

    const client = new DataAPIClient(ASTRA_DB_APPLICATION_TOKEN!);
    const db = ASTRA_DB_NAMESPACE
      ? client.db(ASTRA_DB_API_ENDPOINT!, { keyspace: ASTRA_DB_NAMESPACE })
      : client.db(ASTRA_DB_API_ENDPOINT!);
    const collection = await db.collection(ASTRA_DB_COLLECTION!);
    const cursor = await collection.find(null, {
      sort: { $vector: embedding.data[0].embedding },
      limit: 10,
    });
    const documents = await cursor.toArray();
    const docContext = documents
      .map((document) => document.text)
      .filter((text): text is string => typeof text === 'string')
      .join('\n\n');

    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: `You are FitBot, a fitness expert. Answer questions about workouts, nutrition, exercise form, recovery, and healthy lifestyle habits with clear, practical guidance. Use the following retrieved context when relevant:\n\n${docContext}`,
      messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error('Chat request failed while contacting OpenAI or Astra DB:', error);
    return Response.json(
      { error: 'Chat request failed. Check the Render server logs for details.' },
      { status: 500 },
    );
  }
}
