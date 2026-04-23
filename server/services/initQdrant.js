import client from "./qdrant.js";

export const COLLECTION_NAME = "pdf_chunks";

export const initCollection = async () => {
  try {
    await client.createCollection(COLLECTION_NAME, {
      vectors: {
        size: 3072, // Gemini embedding size
        distance: "Cosine",
      },
    });

    console.log("✅ Collection created");
  } catch (error) {
    console.log("⚠️ Collection may already exist");
  }
};