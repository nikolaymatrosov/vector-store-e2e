import OpenAI from "openai";

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Poll for vector store file completion with 404 error handling
 * @param client OpenAI client instance
 * @param vectorStoreId Vector store ID
 * @param fileId File ID to poll
 * @param options Polling options
 * @returns Completed file object
 */
export async function pollVectorStoreFile(
  client: OpenAI,
  vectorStoreId: string,
  fileId: string,
  options: {
    maxRetries?: number;
    pollIntervalMs?: number;
  } = {}
): Promise<OpenAI.VectorStores.VectorStoreFile> {
  const { maxRetries = 120, pollIntervalMs = 1000 } = options;
  let storedFile: OpenAI.VectorStores.VectorStoreFile | null = null;

  for (let retry = 0; retry < maxRetries; retry++) {
    await sleep(pollIntervalMs);
    try {
      storedFile = await client.vectorStores.files.retrieve(fileId, {
        vector_store_id: vectorStoreId,
      });
      if (storedFile.status === "completed") {
        return storedFile;
      }
      if (storedFile.status === "failed") {
        throw new Error(`File processing failed: ${fileId}`);
      }
    } catch (error: any) {
      // Ignore 404 errors during polling (file might not be ready yet)
      if (error?.status === 404 || error?.response?.status === 404) {
        console.log(
          `  ⏳ File not yet available (404), retrying... (${
            retry + 1
          }/${maxRetries})`
        );
        continue;
      }
      throw error;
    }
  }

  throw new Error(
    `File processing timeout after ${
      (maxRetries * pollIntervalMs) / 1000
    }s: ${fileId}`
  );
}
