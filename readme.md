# 📄 Q&A with PDF

A basic AI-powered application to **chat with your PDF documents**.
Built as a learning project to understand **RAG (Retrieval-Augmented Generation)**, vector databases, and LLM integration.

---

## 🚀 Features

* Upload PDF files
* Extract and chunk text
* Generate embeddings
* Store vectors in Qdrant
* Ask questions based on document context
* Streaming responses (real-time typing effect)

---

## 🧠 Tech Stack

* **Frontend:** React (Vite) + Tailwind CSS
* **Backend:** Node.js + Express
* **PDF Parsing:** pdf-parse
* **Embeddings:** Google Gemini
* **Vector DB:** Qdrant (Docker)
* **LLM (Streaming):** Groq (LLaMA)

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repo

```bash
git clone <your-repo-url>
cd qawithpdf
```

---

### 2️⃣ Install dependencies

```bash
cd server
npm install

cd ../client
npm install
```

---

### 3️⃣ Run Qdrant (Docker)

Make sure Docker is installed, then run:

```bash
docker run -p 6333:6333 qdrant/qdrant
```

---

### 4️⃣ Setup Environment Variables

Create a `.env` file inside the `server/` folder:

```env
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
QDRANT_URL=http://localhost:6333
```

---

## 🔑 Get API Keys

* Gemini API → https://aistudio.google.com/
* Groq API → https://console.groq.com/
* Qdrant → Local (Docker) or Cloud (optional)

---

### 5️⃣ Run the app

#### Start backend

```bash
cd server
npm run dev
```

#### Start frontend

```bash
cd client
npm run dev
```

---

## 🧪 Usage

1. Upload a PDF
2. Ask questions
3. Get answers based on document context

---

## 📌 Note

This is a **learning project**, not production-ready.
Focus is on understanding:

* RAG pipeline
* Embeddings & vector search
* LLM integration
* Streaming responses

---

## 🚀 Future Improvements

* Better chunking & retrieval
* Source highlighting
* Multi-PDF support
* Chat history persistence
* UI improvements

---

## 🤝 Contributing

Feel free to fork and experiment. This project is meant for learning and exploration.

---
