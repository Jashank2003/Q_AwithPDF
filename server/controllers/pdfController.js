import fs from "fs";
import { initCollection } from "../services/initQdrant.js";
import  {PDFParse}  from 'pdf-parse';
import { chunkText } from "../utils/chunkText.js";
import { getEmbedding } from "../services/embedding.js";
import { COLLECTION_NAME } from "../services/initQdrant.js";
import client from "../services/qdrant.js";
import ai from "../services/gemini.js";
import Groq from "groq-sdk";
import dotenv from "dotenv";
dotenv.config()

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const uploadPdf = async (req, res) => {
  try {
    const filePath = req.file.path;


    //Read PDF
    const dataBuffer = fs.readFileSync(filePath);
    const parser = new PDFParse({data: dataBuffer});
    const pdfData = await parser.getText();
    await parser.destroy();
    //Clean Text
    const cleanedText = pdfData.text.replace(/\s+/g," ").trim();


    //Chunk Text
    const chunks = chunkText(cleanedText);

    console.log("Total Chunks:", chunks.length);

    // Generate Embeddings
    const embeddings = await Promise.all(
        chunks.map(async (chunkText,index) =>{
            const vector = await getEmbedding(chunkText);
            return{
                id: index,
                text: chunkText,
                vector,
            };
        })
    );

    // Delete File
    fs.unlinkSync(filePath);

    // Temp Response For Development/Debug
    res.json({
      message: "PDF processed successfully",
      totalChunks: embeddings.length,
      sampleChunk: embeddings[0]?.text,
      vectorLength: embeddings[0]?.vector.length,
      
    });
    
    // Send Embeddings to Qdrant
    try{
        await client.getCollection(COLLECTION_NAME);
        console.log("Collection Exists all good moving to finding")

    }catch(err){
        console.log("Collection doesn't exist Waiting for it to be created");
        await initCollection();
    }

    await client.delete(COLLECTION_NAME, {
    filter: {}, // empty filter = delete ALL points
    });

    await client.upsert(COLLECTION_NAME,{
        points: embeddings.map((item,index) =>({
            id: index+1,
            vector: item.vector,
            payload:{
                text:item.text,
            },
        })),
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to process PDF" });
  }
};


// export const askQuestion = async(req,res)=>{
//     try{
//         const {question} = req.body;

//         // Get Embedding of question
//         const queryVector = await getEmbedding(question);

//         // search relevant vectors from qdrant
//         const searchResults = await client.search(COLLECTION_NAME, {
//             vector: queryVector,
//             limit: 10,
//         });

//         // Get and join all text and create context
//         const context = searchResults.map((item) =>item.payload.text).join("\n\n");
//         console.log("Context found",context);
//         // Prompt
//         const prompt = `
//             You are a helpful assistant that answers questions based ONLY on the provided context.

//             Rules:
//             - If the answer is clearly present in the context, respond with a clear and concise answer also improve the text quality but do not make up things.
//             - If the answer is partially present, provide the best possible answer using only the available context.
//             - If the answer is NOT present in the context, DO NOT make up information.

//             Instead say:
//             "I could not find specific information about this in the provided document."

//             Then optionally guide the user on what might help 

//             Context:
//             ${context}

//             Question:
//             ${question}
//             `;

//         // get answer from GEMINI
//         const model = ai.models.generateContent;
//         const response = await ai.models.generateContent({
//             model:"gemini-3-flash-preview",
//             contents:[{parts:[{text:prompt}]}],
//         });

//         const answer = response.candidates?.[0]?.content?.parts?.[0]?.text || "No Answer Generated";

//         res.json({
//             question,
//             answer,
//         });    
//     }
//     catch(err){
//         console.error(err);
//         res.status(500).json({error:"Failed to generate answer"});
//     }
// }

// Just trying real Streaming version using Groq sdk
export const askQuestion = async (req, res) => {
  try {
    const { question } = req.body;

    // 1. Get embedding of question
    const queryVector = await getEmbedding(question);

    // 2. Search Qdrant
    const searchResults = await client.search(COLLECTION_NAME, {
      vector: queryVector,
      limit: 6,
    });

    // 3. Build context
    const context = searchResults
      .map((item) => item.payload.text)
      .join("\n\n");

    console.log("Context found:", context);

    // 4. Prompt
    const prompt = `
You are a helpful assistant that answers questions based ONLY on the provided context.

Rules:
- If the answer is clearly present, respond clearly but in natural english.
- If partially present, answer using available info only.
- If NOT present, say:
"I could not find this in the document, but based on general knowledge..." and then answer.

- If user greets (Hi, Hello, Thanks), respond naturally.
- Behave friendly and helpful.

Context:
${context}

Question:
${question}
`;


   // 🔥 5. REAL STREAMING (Groq)
    const stream = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant", // fast + free
      messages: [
        { role: "user", content: prompt },
      ],
      stream: true,
    });

    // headers for streaming
    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Transfer-Encoding", "chunked");

    // stream tokens
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      res.write(content);
    }

    res.end();

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate answer" });
  }
};