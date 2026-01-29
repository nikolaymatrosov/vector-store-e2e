/**
 * E2E Test Script for Yandex AI Studio Vector Store
 *
 * This script demonstrates the complete workflow of using the Yandex AI Studio
 * Vector Store through the OpenAI SDK. It covers:
 * - Creating a vector store
 * - Uploading files individually with attributes
 * - Batch uploading files with custom chunking strategies
 * - Performing various semantic searches
 * - Cleaning up resources
 */

import OpenAI from "openai";
import * as path from "path";
import * as dotenv from "dotenv";
import { printStepHeader, printSummary } from "./utils/console";
import { createVectorStore } from "./steps/01_create_vector_store";
import { uploadIndividualFiles } from "./steps/02_upload_individual_files";
import { batchUploadFiles } from "./steps/03_batch_upload_files";
import { verifyVectorStore } from "./steps/04_verify_vector_store";
import { performSemanticSearches } from "./steps/05_perform_searches";
import { listVectorStoreFiles } from "./steps/06_list_files";
import { cleanupResources } from "./steps/07_cleanup";

// Load environment variables from e2e/.env
dotenv.config({ path: path.join(__dirname, ".env") });

// Initialize OpenAI client with Yandex endpoint
const client = new OpenAI({
  apiKey: process.env.YC_API_KEY!,
  baseURL: process.env.YC_BASE_URL || "https://ai.api.cloud.yandex.net/v1",
  project: process.env.YC_FOLDER_ID,
});

/**
 * Main E2E test function
 */
async function runE2E(): Promise<void> {
  let vectorStoreId: string | null = null;
  const uploadedFiles: Array<{ id: string; name: string }> = [];
  const uploadedFileIds: string[] = [];

  try {
    // Validate environment variables
    printStepHeader("🚀 Yandex AI Studio Vector Store E2E Test");

    if (!process.env.YC_API_KEY) {
      throw new Error("YC_API_KEY not set in .env file");
    }
    if (!process.env.YC_FOLDER_ID) {
      throw new Error("YC_FOLDER_ID not set in .env file");
    }

    console.log("✓ Environment variables validated");
    console.log();

    // ========== STEP 1: Create Vector Store ==========
    const vectorStore = await createVectorStore(client);
    vectorStoreId = vectorStore.id;

    // ========== STEP 2: Upload Individual Files with Attributes ==========
    const uploadedFilesResult = await uploadIndividualFiles(
      client,
      vectorStoreId,
      uploadedFileIds
    );
    uploadedFiles.push(...uploadedFilesResult);

    // ========== STEP 2b: Batch Upload Files ==========
    await batchUploadFiles(client, vectorStoreId, uploadedFileIds);

    // ========== STEP 3: Verify Vector Store Status ==========
    await verifyVectorStore(client, vectorStoreId);

    // ========== STEP 4: Perform Semantic Searches ==========
    await performSemanticSearches(client, vectorStoreId);

    // ========== STEP 5: List Vector Store Files ==========
    await listVectorStoreFiles(client, vectorStoreId);

    // ========== STEP 6: Cleanup Resources ==========
    if (process.env.SKIP_CLEANUP !== 'true') {
      await cleanupResources(client, vectorStoreId, uploadedFileIds);
    } else {
      console.log('\n⏭️  Skipping cleanup (SKIP_CLEANUP=true)');
      console.log(`Vector Store ID: ${vectorStoreId}`);
      console.log(`Uploaded File IDs: ${uploadedFileIds.join(', ')}`);
    }

    // ========== SUCCESS ==========
    printStepHeader("✅ E2E Test Completed Successfully!");
    printSummary("Summary:", [
      `Created vector store: ${vectorStoreId}`,
      `Uploaded ${uploadedFilesResult.length} individual files with attributes`,
      `Batch uploaded 2 files with custom chunking`,
      "Performed 5 different search tests",
      "Listed all files with metadata",
      process.env.SKIP_CLEANUP === 'true' ? "Skipped cleanup (SKIP_CLEANUP=true)" : "Cleaned up all resources"
    ]);
  } catch (error: any) {
    console.error("\n");
    printStepHeader("❌ Error during E2E test:");

    if (error.response) {
      console.error("API Error Response:");
      console.error(`  Status: ${error.response.status}`);
      console.error(
        `  Message: ${error.response.data?.error?.message || error.message}`
      );
    } else {
      console.error(error.message);
    }
    console.error();

    // Attempt cleanup on error
    if (vectorStoreId) {
      try {
        console.log("Attempting to clean up vector store after error...");
        await client.vectorStores.delete(vectorStoreId);
        console.log("✓ Vector store cleanup successful");
      } catch (cleanupError: any) {
        console.error("Failed to cleanup vector store:", cleanupError.message);
      }
    }

    // Cleanup uploaded files
    if (uploadedFileIds.length > 0) {
      try {
        console.log(`Attempting to clean up ${uploadedFileIds.length} uploaded files...`);
        for (const fileId of uploadedFileIds) {
          try {
            await client.files.delete(fileId);
          } catch (fileError) {
            // Ignore individual file deletion errors during cleanup
          }
        }
        console.log("✓ Files cleanup successful");
      } catch (cleanupError: any) {
        console.error("Failed to cleanup files:", cleanupError.message);
      }
    }

    process.exit(1);
  }
}

// Run the E2E test
runE2E();
