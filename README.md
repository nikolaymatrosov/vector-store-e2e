# E2E Tests for Yandex AI Studio Vector Store

This directory contains end-to-end integration tests for the Yandex AI Studio Vector Store using the OpenAI SDK.

## Prerequisites

1. **Yandex Cloud Account** with AI Studio API access
2. **API Key and Folder ID** from Yandex Cloud console
3. **Node.js** >= 22.15.0

## Setup

### 1. Install Dependencies

From the project root:

```bash
npm install
```

This will install all dependencies including `ts-node` and `dotenv` required for running the E2E tests.

### 2. Configure Environment Variables

Create a `.env` file in the `e2e/` directory:

```bash
cp e2e/.env.example e2e/.env
```

Edit `e2e/.env` with your Yandex Cloud credentials:

```bash
YC_API_KEY=your-actual-api-key-here
YC_FOLDER_ID=your-actual-folder-id-here
YC_BASE_URL=https://ai.api.cloud.yandex.net/v1
YC_DISABLE_LOGGING=true
```

**How to get credentials:**

- **API Key**: Go to [Yandex Cloud Console](https://console.cloud.yandex.com/) → AI Studio → API Keys
- **Folder ID**: Available in the cloud console under your project/folder settings

## Running E2E Tests

From the project root, run:

```bash
npm run start
```

The script will execute directly using `ts-node` (no compilation needed).

## What the E2E Test Does

The test script demonstrates the complete Vector Store workflow:

### 1. **Create Vector Store**

- Creates a new vector store with automatic 1-day expiration
- Prevents accumulating test data in your cloud account

### 2. **Upload Individual Files (3 files)**

- Uploads files one-by-one with custom metadata attributes
- Sets different priorities and categories for filtering
- Uses chunking strategy: 800 tokens with 400 overlap

**Files uploaded individually:**

- `faq-policies.txt` (customer-service, high priority)
- `product-guide.txt` (technical, high priority)
- `support-documentation.txt` (support, medium priority)

### 3. **Batch Upload Files (2 files)**

- Demonstrates bulk upload with per-file configurations
- Uses different chunking strategies for each file
- Adds department-specific metadata

**Files uploaded in batch:**

- `marketing-content.txt` (marketing, low priority, 1200 tokens/200 overlap)
- `legal-terms.txt` (legal, high priority, 600 tokens/100 overlap)

### 4. **Verify Vector Store Status**

- Checks file counts and processing status
- Displays storage usage statistics

### 5. **Perform Semantic Searches (5 tests)**

#### Test 1: Basic Semantic Search

Query: "What is the return policy?"

- Demonstrates simple vector similarity search
- Returns top 5 most relevant results

#### Test 2: Search with Query Rewriting

Query: "I'd like to know about product warranty coverage"

- Automatically optimizes the query for better results
- Shows original vs. rewritten query

#### Test 3: Single Attribute Filter

Query: "technical specifications"
Filter: `category = 'technical'`

- Searches only within technical documentation

#### Test 4: Complex Attribute Filter

Query: "customer issues and solutions"
Filter: `priority = 'high' AND (category = 'customer-service' OR 'support')`

- Demonstrates compound filtering with AND/OR logic

#### Test 5: Ranking Options

Query: "troubleshooting common issues"

- Uses score threshold (0.5) to filter low-quality matches
- Specifies ranker version for consistent results

### 6. **List All Files**

- Retrieves all files in the vector store
- Displays file IDs, status, and attributes

### 7. **Cleanup Resources**

- Deletes the vector store and all associated files
- Prevents ongoing storage charges

## Expected Output

```txt
======================================================================
🚀 Yandex AI Studio Vector Store E2E Test
======================================================================

✓ Environment variables validated

======================================================================
STEP 1: Create Vector Store
======================================================================

✓ Vector store created:
  ID: vs_abc123xyz
  Name: E2E Test Vector Store - 2024-01-15T10:30:00.000Z
  Expires: 1 day after last activity

======================================================================
STEP 2: Upload Individual Files with Attributes
======================================================================

Uploading faq-policies.txt...
  Category: customer-service
  Priority: high
✓ faq-policies.txt uploaded successfully
  File ID: file-abc123
  Status: completed

[... additional uploads ...]

======================================================================
STEP 4: Perform Semantic Searches
======================================================================

--- Test 1: Basic Semantic Search ---
Query: "What is the return policy?"

Found 3 results:

  Result 1:
    File: faq-policies.txt
    Score: 0.8542
    Content: We accept returns within 30 days of purchase. Items must be unused and in original packaging...

[... additional search results ...]

======================================================================
✅ E2E Test Completed Successfully!
======================================================================
```

## Troubleshooting

### Common Issues

#### "YC_API_KEY not set in .env file"

- Ensure you created `e2e/.env` (not just `.env.example`)
- Verify the file contains `YC_API_KEY=your-actual-key`

#### "Authentication failed" or "403 Forbidden"

- Check that your API key is valid and hasn't expired
- Verify the API key has Vector Store permissions
- Ensure you're using the correct Folder ID

#### "Network error" or "Connection timeout"

- Check your internet connection
- Verify the base URL is correct: `https://ai.api.cloud.yandex.net/v1`
- Try disabling VPN if using one

#### "File upload failed"

- Ensure all sample data files exist in `e2e/sample-data/`
- Check file permissions are readable
- Verify disk space is available

#### TypeScript compilation errors

- Run `npm install` to ensure all dependencies are installed
- Check that `ts-node` is installed: `npm list ts-node`

## Cost Considerations

This E2E test is designed to minimize costs:

- **Storage**: ~10 KB total (5 small text files)
- **Duration**: Vector store auto-expires after 1 day
- **Estimated cost**: < $0.01 per run

**Pricing information:**

- First 1 GB storage: Free
- Beyond 1 GB: $0.10/GB/day
- This test uses only 0.01 MB (~0.001% of free tier)

## Development

### Modifying the Test

To customize the test:

1. **Add more sample files**: Create new `.txt` files in `e2e/sample-data/`
2. **Change chunking strategy**: Edit `chunk_size_tokens` and `chunk_overlap_tokens`
3. **Add new search tests**: Add additional queries in Step 4
4. **Test different attributes**: Modify the `attributes` objects in Step 2

## License

Same license as the parent project (MIT).
