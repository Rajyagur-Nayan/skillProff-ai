const express = require("express");
const cors = require("cors");
const multer = require("multer");
const pdfParse = require("pdf-parse");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(
  cors({
    origin:
      "*" || "http://localhost:3000" || "https://skillproff-ai.vercel.app",
  }),
);
app.use(express.json());

// Multer Setup (Memory Storage)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const { GoogleGenerativeAI } = require("@google/generative-ai");

// Gemini Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function scoreResume(text) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `
    You are an expert HR AI. Analyze the following resume text and extract the top skills.
    Also, assign a "Skill Score" from 0 to 100 based on the quality, experience, and clarity of the resume.
    
    Resume Text:
    "${text.substring(0, 5000)}" 
    
    Return ONLY a JSON object with this format, no markdown, no backticks:
    {
        "skillScore": number,
        "skills": ["evaluated skill 1", "evaluated skill 2", "evaluated skill 3", "evaluated skill 4", "evaluated skill 5"]
    }
    `;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  let textResponse = response.text();

  // Clean up markdown code blocks if present
  textResponse = textResponse.replace(/^```json\n/, "").replace(/\n```$/, "");

  return JSON.parse(textResponse);
}

app.post("/score", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("Processing file:", req.file.originalname);

    const dataBuffer = req.file.buffer;
    const pdfData = await pdfParse(dataBuffer);
    const text = pdfData.text;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "Could not extract text from PDF" });
    }

    const result = await scoreResume(text);

    console.log("Score generated:", result);
    res.json(result);
  } catch (error) {
    console.error("Error processing resume:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

app.get("/", (req, res) => {
  res.send("SkillProof AI Backend is Running");
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
