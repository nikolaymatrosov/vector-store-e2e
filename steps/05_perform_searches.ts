import OpenAI from "openai";
import { printStepHeader } from "../utils/console";

/**
 * Step 4: Perform Semantic Searches
 */
export async function performSemanticSearches(
  client: OpenAI,
  vectorStoreId: string
): Promise<void> {
  printStepHeader("STEP 4: Perform Semantic Searches");

  // Test 1: Basic Semantic Search
  console.log("--- Test 1: Basic Semantic Search ---");
  const query1 = "What is the return policy?";
  console.log(`Query: "${query1}"`);
  console.log();

  const results1 = await client.vectorStores.search(vectorStoreId, {
    query: query1,
    max_num_results: 5,
  });

  console.log(`Found ${results1.data.length} results:`);
  results1.data.forEach((result, idx) => {
    console.log(`\n  Result ${idx + 1}:`);
    console.log(`    File: ${result.filename}`);
    console.log(`    Score: ${result.score.toFixed(4)}`);
    const content = result.content[0]?.text || "";
    // const preview =
      // content.length > 100 ? content.substring(0, 100) + "..." : content;
    console.log(`    Content: ${JSON.stringify(content)}`);
  });
  console.log();

  // Test 2: Search with Query Rewriting
  console.log("--- Test 2: Search with Query Rewriting ---");
  const query2 = "I'd like to know about product warranty coverage";
  console.log(`Original query: "${query2}"`);

  const results2 = await client.vectorStores.search(vectorStoreId, {
    query: query2,
    max_num_results: 3,
    rewrite_query: true,
  });

  // Note: search_query field may not be available in response
  console.log(`Found ${results2.data.length} results`);
  results2.data.forEach((result, idx) => {
    console.log(
      `  ${idx + 1}. ${result.filename} (score: ${result.score.toFixed(4)})`
    );
  });
  console.log();

  // Test 3: Search with Attribute Filter (Single Condition)
  console.log("--- Test 3: Search with Single Attribute Filter ---");
  const query3 = "technical specifications";
  console.log(`Query: "${query3}"`);
  console.log(`Filter: category = 'technical'`);
  console.log();

  const results3 = await client.vectorStores.search(vectorStoreId, {
    query: query3,
    max_num_results: 5,
    filters: {
      type: "eq",
      key: "category",
      value: "technical",
    },
  });

  console.log(`Found ${results3.data.length} results in technical category:`);
  results3.data.forEach((result, idx) => {
    console.log(`\n  Result ${idx + 1}:`);
    console.log(`    File: ${result.filename}`);
    console.log(`    Category: ${result.attributes?.category || "N/A"}`);
    console.log(`    Score: ${result.score.toFixed(4)}`);
  });
  console.log();

  // Test 4: Search with Complex Attribute Filter
  console.log("--- Test 4: Search with Complex Attribute Filter ---");
  const query4 = "customer issues and solutions";
  console.log(`Query: "${query4}"`);
  console.log(
    `Filter: priority = 'high' AND (category = 'customer-service' OR 'support')`
  );
  console.log();

  const results4 = await client.vectorStores.search(vectorStoreId, {
    query: query4,
    max_num_results: 10,
    filters: {
      type: "and",
      filters: [
        {
          type: "eq",
          key: "priority",
          value: "high",
        },
        {
          type: "or",
          filters: [
            { type: "eq", key: "category", value: "customer-service" },
            { type: "eq", key: "category", value: "support" },
          ],
        },
      ],
    },
  });

  console.log(
    `Found ${results4.data.length} high-priority customer/support results`
  );
  results4.data.forEach((result, idx) => {
    console.log(
      `  ${idx + 1}. ${result.filename} (category: ${
        result.attributes?.category
      }, score: ${result.score.toFixed(4)})`
    );
  });
  console.log();

  // Test 5: Search with Ranking Options
  console.log("--- Test 5: Search with Ranking Options ---");
  const query5 = "troubleshooting common issues";
  console.log(`Query: "${query5}"`);
  console.log(`Ranking: score_threshold >= 0.5`);
  console.log();

  const results5 = await client.vectorStores.search(vectorStoreId, {
    query: query5,
    max_num_results: 5,
    ranking_options: {
      ranker: "default-2024-11-15",
      score_threshold: 0.5,
    },
  });

  console.log(
    `High-relevance results (score >= 0.5): ${results5.data.length}`
  );
  results5.data.forEach((result, idx) => {
    console.log(
      `  ${idx + 1}. ${result.filename} (score: ${result.score.toFixed(4)})`
    );
  });
  console.log();
}
