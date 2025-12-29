import OpenAI from "openai";
import { printStepHeader, printSummary } from "../utils/console";

/**
 * Step 1: Create Vector Store
 */
export async function createVectorStore(
  client: OpenAI
): Promise<OpenAI.VectorStores.VectorStore> {
  printStepHeader("STEP 1: Create Vector Store");

  const vectorStore = await client.vectorStores.create({
    name: `e2eVectorStore${new Date().toISOString()}`,
    expires_after: {
      anchor: "last_active_at",
      days: 1,
    },
  });

  printSummary("✓ Vector store created:", [
    { key: "ID", value: vectorStore.id },
    { key: "Name", value: vectorStore.name },
    "Expires: 1 day after last activity",
  ]);

  return vectorStore;
}
