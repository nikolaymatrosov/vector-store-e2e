import OpenAI from "openai";
import { printStepHeader } from "../utils/console";

/**
 * Step 6: Cleanup Resources
 */
export async function cleanupResources(
  client: OpenAI,
  vectorStoreId: string,
  uploadedFileIds: string[]
): Promise<void> {
  printStepHeader("STEP 6: Cleanup Resources");

  console.log("Deleting vector store (includes all files)...");
  const deleted = await client.vectorStores.delete(vectorStoreId);
  console.log(`✓ Vector store deleted: ${deleted.deleted}\n`);

  // Delete uploaded files from Files API
  let deletionOutput = `Deleting ${uploadedFileIds.length} uploaded files...\n`;
  for (const fileId of uploadedFileIds) {
    try {
      await client.files.delete(fileId);
      deletionOutput += `  ✓ Deleted file: ${fileId}\n`;
    } catch (error: any) {
      deletionOutput += `  ✗ Failed to delete file ${fileId}: ${error.message}\n`;
    }
  }
  console.log(deletionOutput);
}
