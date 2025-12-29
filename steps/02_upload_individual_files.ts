import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";
import { printStepHeader, printSummary } from "../utils/console";
import { pollVectorStoreFile } from "../utils/polling";

/**
 * Step 2: Upload Individual Files with Attributes
 */
export async function uploadIndividualFiles(
  client: OpenAI,
  vectorStoreId: string,
  uploadedFileIds: string[]
): Promise<Array<{ id: string; name: string }>> {
  printStepHeader("STEP 2: Upload Individual Files with Attributes");

  const individualFiles = [
    {
      name: "faq-policies.txt",
      category: "customer-service",
      priority: "high",
    },
    { name: "product-guide.txt", category: "technical", priority: "high" },
    {
      name: "support-documentation.txt",
      category: "support",
      priority: "medium",
    },
  ];

  const uploadedFiles: Array<{ id: string; name: string }> = [];

  for (const { name, category, priority } of individualFiles) {
    const filePath = path.join(__dirname, "..", "sample-data", name);
    const fileStream = fs.createReadStream(filePath);
    const file = new File([fileStream as any], name, { type: "text/plain" });

    printSummary(`Uploading ${name}...`, [
      { key: "Category", value: category },
      { key: "Priority", value: priority },
    ]);

    // Step 1: Upload file to Files API
    const uploadedFile = await client.files.create({
      file,
      purpose: "assistants",
    });

    uploadedFileIds.push(uploadedFile.id);
    console.log(`  ✓ Uploaded to Files API: ${uploadedFile.id}`);

    // Step 2: Add file to vector store with chunking strategy
    const createdFile = await client.vectorStores.files.create(vectorStoreId, {
      file_id: uploadedFile.id,
      chunking_strategy: {
        type: "static",
        static: {
          max_chunk_size_tokens: 800,
          chunk_overlap_tokens: 400,
        },
      },
    });

    console.log(`  ✓ File creation initiated: ${createdFile.id}`);

    // Poll for completion with 404 handling
    const storedFile = await pollVectorStoreFile(client, vectorStoreId, createdFile.id, {
      maxRetries: 120,
      pollIntervalMs: 1000,
    });
    
    // Built-in polling method doen't work due to race condition on server side
    // relsoving in 404 not found errors
    /*
    const storedFile = await client.vectorStores.files.createAndPoll(vectorStoreId, {
      file_id: uploadedFile.id,
      chunking_strategy: {
        type: "static",
        static: {
          max_chunk_size_tokens: 800,
          chunk_overlap_tokens: 400,
        },
      },
    });
    */ 

    console.log(`  ✓ Added to vector store (status: ${storedFile.status})`);

    // Step 3: Update file with attributes
    const updatedFile = await client.vectorStores.files.update(storedFile.id, {
      vector_store_id: vectorStoreId,
      attributes: {
        category,
        priority,
        upload_date: Math.floor(Date.now() / 1000),
      },
    });

    printSummary(`✓ ${name} completed with attributes`, [
      { key: "File ID", value: updatedFile.id },
      { key: "Status", value: updatedFile.status },
    ]);

    uploadedFiles.push({ id: updatedFile.id, name });
  }

  return uploadedFiles;
}
