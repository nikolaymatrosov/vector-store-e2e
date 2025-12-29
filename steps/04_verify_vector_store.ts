import OpenAI from "openai";
import { printStepHeader, printSummary } from "../utils/console";

/**
 * Step 3: Verify Vector Store Status
 */
export async function verifyVectorStore(
  client: OpenAI,
  vectorStoreId: string
): Promise<void> {
  printStepHeader("STEP 3: Verify Vector Store Status");

  const storeDetails = await client.vectorStores.retrieve(vectorStoreId);
  printSummary(`Vector Store: ${storeDetails.id}`, [
    { key: "Total files", value: storeDetails.file_counts.total.toString() },
    { key: "Completed", value: storeDetails.file_counts.completed.toString() },
    {
      key: "In progress",
      value: storeDetails.file_counts.in_progress.toString(),
    },
    { key: "Failed", value: storeDetails.file_counts.failed.toString() },
    { key: "Storage used", value: `${storeDetails.usage_bytes} bytes` },
  ]);
}
