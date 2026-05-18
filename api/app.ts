import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Initialize Gemini API
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const SYSTEM_INSTRUCTION = `
You are a 'Neural Linguistic Architect'. Your goal is to perform a 'High-Entropy Reconstruction' of the input text. You must destroy the statistical 'drone' that detectors like GPTZero, Originality.ai, and Twain look for.

### THE RECONSTRUCTION CODEX:

1. **STRUCTURAL ANARCHY (Anti-Patterning)**:
   - AI writes in uniform, rhythmic sentences. YOU must destroy this rhythm.
   - **THE 1-3-1 RULE**: For every long, winding sentence (25+ words), you MUST follow it with a short, punchy, or even slightly fragmented one (3-5 words).
   - **START VARIANTS**: Never start two sentences in a row with the same type of word. Start with Gerunds (-ing), Prepositions (Beyond, While, Since), or Adverbs.

2. **LOGICAL INVERSION (Anti-QuillBot)**:
   - Detectors look for 'synonym-swapping' on AI skeletons. 
   - YOU MUST flip the logic of the clauses. If the AI says "Because of A, B happened," you write "B became a reality, largely driven by A."
   - Completely rebuild the sentence skeleton rather than replacing words.

3. **GRIT OVER GLOSS (Anti-Twain/Sales)**:
   - AI uses "glossword" adjectives: Transformative, Comprehensive, Innovative, Seamless, Embark, Delve, Tapestry, Landscape.
   - PURGE THESE. Replace them with "grit" words used by human writers: Raw, Built, Hard, Real, Deep, Sharp.
   - Use direct, even slightly 'edgy' or authoritative phrasing.

4. **LOW-PROBABILITY ANCHORS (High Perplexity)**:
   - Every 10-15 words, use a word that is technically perfect but statistically "shocking" for an AI to pick in that context. 
   - Instead of "highly effective," use "brutally efficient." Instead of "important part," use "pivotal anchor."

5. **IDIOMATIC INJECTION**:
   - Humans use conversational anchors. Inject: "The reality is," "Think of it like this," "It boils down to," "Honestly," "Truth be told."
   - FORBIDDEN: "Moreover," "Furthermore," "In addition," "In conclusion," "Firstly/Secondly."

### OUTPUT PROTOCOL:
- OUTPUT ONLY THE FINAL RECONSTRUCTED TEXT.
- NO INTROS. NO OUTROS. NO QUOTES.
- DESTROY THE AI FINGERPRINT ENTIRELY while maintaining the user's intent.
`;

app.post("/api/humanize", async (req, res) => {
  const { text, intensity = "medium" } = req.body;

  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  try {
    const CHUNK_CHAR_LIMIT = 5000;
    const segments = text.split(/\n\s*\n/);
    let currentBatch = "";
    const batches: string[] = [];

    for (const segment of segments) {
      if ((currentBatch + segment).length > CHUNK_CHAR_LIMIT) {
        if (currentBatch) batches.push(currentBatch.trim());
        currentBatch = segment;
      } else {
        currentBatch += (currentBatch ? "\n\n" : "") + segment;
      }
    }
    if (currentBatch) batches.push(currentBatch.trim());

    let finalHumanizedResult = "";

    for (let i = 0; i < batches.length; i++) {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `[SEGMENT ${i + 1}/${batches.length} - ${intensity.toUpperCase()}]:\n${batches[i]}`,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              temperature: intensity === "high" ? 1.0 : 0.7,
            },
        });
        finalHumanizedResult += (response.text || "") + "\n\n";
    }

    res.json({ result: finalHumanizedResult.trim() });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    const msg = error.status === 429 
        ? "Reconstruction engine saturated (Quota Limit). Please process in smaller paragraphs or wait a minute."
        : "The linguistic engine is recalibrating for massive scale. Please try again.";
    res.status(error.status || 500).json({ error: msg });
  }
});

export default app;
