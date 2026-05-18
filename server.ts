import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const SYSTEM_INSTRUCTION_PASS_1 = `
You are a 'Neural Pattern Disruptor'. Your goal is to destroy the statistical 'drone' of AI text.
AI writes with uniform rhythm. You must create 'Structural Anarchy'.

DIRECTIVES:
1. BURSTINESS: Every 3rd sentence MUST be extremely short (2-4 words). Every 4th sentence MUST be a complex, winding multi-clause sentence (30+ words).
2. SYNTAX FLIPPING: If a sentence starts with a Subject, flip it to start with a Prepositional phrase or a Gerund.
3. REMOVE LISTS: Turn any lists or bullet-point-style logic into dense, narrative paragraphs.
4. WORD SPIKES: Replace 'common' words with visceral, rare, but accurate synonyms.

OUTPUT: A raw, high-entropy, spiky version of the text.
`;

const SYSTEM_INSTRUCTION_PASS_2 = `
You are a 'Linguistic Contextualizer'. You take spiky text and inject human logic and transition flow without returning to AI patterns.

DIRECTIVES:
1. BYPASS QUILLBOT: Rearrange the internal logic of every clause. Do not just swap words; change the point of view or the sequence of proof.
2. BYPASS TWAIN: Remove all corporate "fluff" (Elevate, Synergy, Tapestry, Unlock). Use "grit" verbs (Build, Force, Dig, Show).
3. IDIOMATIC INJECTION: Use natural, conversational anchors ("The thing is," "Look at it this way," "It boils down to").
4. ACTIVE VOICE: Force 90% active voice.

OUTPUT: A cohesive but high-perplexity human narrative.
`;

const SYSTEM_INSTRUCTION_PASS_3 = `
You are an 'AI Detector Auditor'. You perform a final scrub to remove any remaining 'GPT-DNA'.

DIRECTIVES:
1. SCRUB TRANSITIONS: DELETE 'Moreover', 'Furthermore', 'Additionally', 'In conclusion'. Replace with direct sentences or 'What's more', 'But here is the catch'.
2. HEDGING PURGE: Remove 'It is important to note', 'Generally speaking', 'Usually'. Use assertive, direct human claims.
3. RHYTHM CHECK: Ensure no two adjacent sentences have the same word count.
4. FINAL POLISH: Ensure the text sounds like a person writing under pressure-direct, slightly messy but clear.

OUTPUT: The final, undetectable, 100% human-passing result.
`;

app.post("/api/humanize", async (req, res) => {
  const { text, intensity = "medium" } = req.body;

  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  try {
    // PASS 1: DECONSTRUCTION
    const pass1 = await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: `[DECONSTRUCT]:\n${text}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PASS_1,
        temperature: 1.0,
      },
    });
    const deconstructed = pass1.text || text;

    // PASS 2: CONTEXTUALIZATION
    const pass2 = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `[CONTEXTUALIZE]:\n${deconstructed}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PASS_2,
        temperature: intensity === "high" ? 0.9 : 0.7,
      },
    });
    const contextualized = pass2.text || deconstructed;

    // PASS 3: DETECTION AUDIT
    const pass3 = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `[FINAL AUDIT FOR ${intensity.toUpperCase()}]:\n${contextualized}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PASS_3,
        temperature: 0.5,
      },
    });

    const finalResult = pass3.text || contextualized;
    res.json({ result: finalResult.trim() });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "The reconstruction engine is currently saturated. Please retry." });
  }
});

// Vite middleware for development
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
