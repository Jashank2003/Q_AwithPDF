import ai from "./gemini.js";

export const getEmbedding = async (text) =>{
    const response = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: [{ parts: [{ text }] }],
    });

    return response.embeddings[0].values;
}