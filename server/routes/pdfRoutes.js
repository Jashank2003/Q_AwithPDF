import express from "express";
import multer from "multer";
import { uploadPdf } from "../controllers/pdfController.js";
import { askQuestion } from "../controllers/pdfController.js";

const router = express.Router();

// multer setup
const upload = multer({ dest: "uploads/" });

// route
router.get("/", (req, res) => res.send("PDF upload route"));
router.post("/upload", upload.single("pdf"), uploadPdf);
router.post("/ask", askQuestion);
export default router;