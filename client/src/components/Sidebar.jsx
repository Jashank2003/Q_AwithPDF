import { useState } from "react";

export default function Sidebar() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!file) return alert("Select PDF");

    const formData = new FormData();
    formData.append("pdf", file);

    try {
      setUploading(true);

      await fetch("http://localhost:5000/api/pdf/upload", {
        method: "POST",
        body: formData,
      });

      alert("Uploaded ✅");
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-72 bg-gray-900 p-4 flex flex-col gap-4 border-r border-gray-700">
      <h2 className="text-lg font-semibold">📄 PDF Panel</h2>

      <input
        type="file"
        accept="application/pdf"
        onChange={(e) => setFile(e.target.files[0])}
        className="text-sm"
      />

      <button
        onClick={handleUpload}
        className="bg-blue-600 hover:bg-blue-700 p-2 rounded"
      >
        {uploading ? "Uploading..." : "Upload PDF"}
      </button>

      <div className="text-sm text-gray-400">
        Upload a PDF to start chatting
      </div>
    </div>
  );
}