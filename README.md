# FitBot

FitBot is a responsive fitness Q&A chatbot built with Next.js. It uses the AI SDK and OpenAI to generate streamed answers, and Astra DB vector search to retrieve fitness information relevant to each question.

## Features

- Chat interface with prompt suggestions and streamed AI responses
- User and assistant messages displayed on opposite sides of the chat
- Responsive layout for desktop and mobile screens
- Retrieval-augmented answers using fitness content stored in Astra DB
- Seed script that scrapes fitness reference pages, creates embeddings, and stores them in Astra DB

## Technology

- Next.js App Router and React
- AI SDK with the OpenAI provider
- OpenAI embeddings (`text-embedding-3-small`) and chat model (`gpt-4o-mini`)
- DataStax Astra DB Data API
- Puppeteer and LangChain text splitters for seeding

## Requirements

- Node.js 22 or later
- npm
- An OpenAI API key
- A DataStax Astra DB database, application token, and keyspace

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   OPENAI_API_KEY=your-openai-api-key
   ASTRA_DB_API_ENDPOINT=https://your-database-id-region.apps.astra.datastax.com
   ASTRA_DB_APPLICATION_TOKEN=your-astra-application-token
   ASTRA_DB_NAMESPACE=default_keyspace
   ASTRA_DB_COLLECTION=FitBOT
   ```

   Keep `.env` private. It is excluded by `.gitignore`; never commit API keys or database tokens.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Seed the Astra DB collection

Run the seed script when setting up or refreshing the fitness reference data:

```bash
npm run seed
```

The script creates the configured vector collection and inserts text chunks and embeddings from its source pages. It makes external requests to those pages, OpenAI, and Astra DB. Configure the same environment variables before running it.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run seed` | Scrape source pages and load vector documents into Astra DB |
| `npm run lint` | Run ESLint |

## Deployment on Render

Create a **Web Service** from this repository and configure:

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Branch:** `master` (or the branch you choose to deploy)
- **Node version:** 22 or later

Add `OPENAI_API_KEY`, `ASTRA_DB_API_ENDPOINT`, `ASTRA_DB_APPLICATION_TOKEN`, `ASTRA_DB_NAMESPACE`, and `ASTRA_DB_COLLECTION` as Render environment variables. Do not commit secrets to the repository.

The database keyspace and collection must already exist and contain the seeded vector data. Run `npm run seed` locally or as a one-off job with the required environment variables before testing chat.

## Project layout

```text
app/
  api/chat/route.ts       Chat API: retrieve context and stream responses
  Components/             Chat bubbles, loading indicator, and prompt suggestions
  Assets/                 UI images and backgrounds
  global.css              Global and responsive styles
  layout.tsx              Root layout and viewport metadata
  page.tsx                Chat interface
Scripts/
  loadDb.ts               Astra DB collection and data seeding
```
