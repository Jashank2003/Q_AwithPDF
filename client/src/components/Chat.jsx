import { useState } from "react";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

//   const handleAsk = async () => {
//     if (!question) return;

//     const userMessage = { role: "user", content: question };
//     setMessages((prev) => [...prev, userMessage]);

//     setQuestion("");
//     setLoading(true);

//     try {
//       const res = await fetch("http://localhost:5000/api/pdf/ask", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ question }),
//       });

//       const data = await res.json();

//       const botMessage = {
//         role: "assistant",
//         content: data.answer,
//       };

//       setMessages((prev) => [...prev, botMessage]);
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };
const handleAsk = async () => {
  if (!question) return;

  const userMessage = { role: "user", content: question };
  setMessages((prev) => [...prev, userMessage]);

  setQuestion("");

  const botMessage = { role: "assistant", content: "" };
  setMessages((prev) => [...prev, botMessage]);

  try {
    const res = await fetch("http://localhost:5000/api/pdf/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question }),
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");

    let done = false;
    let accumulatedText = "";

    while (!done) {
      const { value, done: doneReading } = await reader.read();
      done = doneReading;

      const chunk = decoder.decode(value);
      accumulatedText += chunk;

      // update last message (bot)
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1].content = accumulatedText;
        return updated;
      });
    }
  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="flex-1 flex flex-col">

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`max-w-xl p-3 rounded-lg ${
              msg.role === "user"
                ? "bg-blue-600 ml-auto"
                : "bg-gray-800"
            }`}
          >
            {msg.content}
          </div>
        ))}

        {loading && (
          <div className="text-gray-400">Thinking...</div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-700 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something..."
          className="flex-1 p-2 rounded bg-gray-800 border border-gray-700 outline-none"
        />

        <button
          onClick={handleAsk}
          className="bg-green-600 px-4 rounded hover:bg-green-700"
        >
          Send
        </button>
      </div>
    </div>
  );
}