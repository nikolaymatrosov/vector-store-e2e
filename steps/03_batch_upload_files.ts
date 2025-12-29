import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";
import { printStepHeader, printSummary } from "../utils/console";

/**
 * Step 2b: Batch Upload Files
 */
export async function batchUploadFiles(
  client: OpenAI,
  vectorStoreId: string,
  uploadedFileIds: string[]
): Promise<void> {
  printStepHeader("STEP 2b: Batch Upload Files");

  console.log("Preparing files for batch upload...");
  const batchFileNames = ["marketing-content.txt", "legal-terms.txt"];
  const batchFileIds: Array<{ name: string; id: string }> = [];

  for (const filename of batchFileNames) {
    const filePath = path.join(__dirname, "..", "sample-data", filename);
    const fileStream = fs.createReadStream(filePath);
    console.log(`Uploading ${filename} for batch...`);

    // Upload to Files API
    const file = new File([fileStream as any], filename, {
      type: "text/plain",
    });

    const uploadedFile = await client.files.create({
      file,
      purpose: "assistants",
    });

    uploadedFileIds.push(uploadedFile.id);
    console.log(`✓ Uploaded ${filename} to Files API: ${uploadedFile.id}`);
    batchFileIds.push({ name: filename, id: uploadedFile.id });
  }
  console.log();

  console.log("Creating batch...");
  const batch = await client.vectorStores.fileBatches.createAndPoll(
    vectorStoreId,
    {
      file_ids: [batchFileIds[0].id, batchFileIds[1].id],
    }
  );

  printSummary("✓ Batch processing completed", [
    { key: "Batch ID", value: batch.id },
    { key: "Status", value: batch.status },
    { key: "Total files", value: batch.file_counts.total.toString() },
    { key: "Completed", value: batch.file_counts.completed.toString() },
    { key: "Failed", value: batch.file_counts.failed.toString() },
  ]);
}
