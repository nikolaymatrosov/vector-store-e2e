import OpenAI from "openai";
import { printStepHeader } from "../utils/console";

/**
 * Step 5: List Vector Store Files
 */
export async function listVectorStoreFiles(
  client: OpenAI,
  vectorStoreId: string
): Promise<void> {
  printStepHeader("STEP 5: List Vector Store Files");

  const filesList = await client.vectorStores.files.list(vectorStoreId, {
    limit: 100,
  });

  console.log(`Total files in vector store: ${filesList.data.length}`);
  console.log();
  filesList.data.forEach((file, idx) => {
    console.log(`  ${idx + 1}. File ID: ${file.id}`);
    console.log(`     Status: ${file.status}`);
    if (file.attributes) {
      console.log(`     Attributes:`, JSON.stringify(file.attributes));
    }
    console.log();
  });
}
