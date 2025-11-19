import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import axios from "axios";
import voice from "elevenlabs-node";
import { exec } from "child_process";
import fs from "fs-extra";
import path from "path";

dotenv.config();

/* ---------------------------------------------------
   OPENROUTER CLIENT
--------------------------------------------------- */
const openrouter = axios.create({
  baseURL: "https://openrouter.ai/api/v1",
  headers: {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
  },
});

/* ---------------------------------------------------
   ASSEMBLY AI CONFIG
--------------------------------------------------- */
const ASSEMBLYAI_API_KEY = process.env.ASSEMBLYAI_API_KEY;
const assemblyHeaders = {
  authorization: ASSEMBLYAI_API_KEY,
};

/* ---------------------------------------------------
   ELEVEN LABS CONFIG
--------------------------------------------------- */
const elevenLabsApiKey = process.env.ELEVEN_LABS_API_KEY;
const voiceID = "Awx8TeMHHpDzbm42nIB6";

/* ---------------------------------------------------
   EXPRESS CONFIG
--------------------------------------------------- */
const app = express();
app.use(express.json());
app.use(cors());

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, "audios/"),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname) || ".webm";
      cb(null, "uploaded_" + Date.now() + ext);
    },
  }),
});

const port = 3000;

/* ---------------------------------------------------
   UTILS
--------------------------------------------------- */
const execCommand = (command) =>
  new Promise((resolve, reject) => {
    exec(command, (err, stdout) => {
      if (err) reject(err);
      resolve(stdout);
    });
  });

const audioFileToBase64 = async (file) => {
  const data = await fs.readFile(file);
  return data.toString("base64");
};

const readJsonTranscript = async (file) => {
  return JSON.parse(await fs.readFile(file, "utf8"));
};

/* ---------------------------------------------------
   LIPSYNC PROCESSOR
--------------------------------------------------- */
const lipSyncMessage = async (id) => {
  const mp3 = `audios/message_${id}.mp3`;
  const wav = `audios/message_${id}.wav`;

  await execCommand(`ffmpeg -y -i ${mp3} ${wav}`);

  await execCommand(
    `bin\\r\\rhubarb.exe -f json -o audios\\message_${id}.json ${wav} -r phonetic`
  );
};

/* ---------------------------------------------------
   ASSEMBLYAI - SPEECH TO TEXT
--------------------------------------------------- */
async function transcribeAudio(filePath) {
  const audioData = await fs.readFile(filePath);

  // Upload to AssemblyAI
  const uploadRes = await axios.post(
    "https://api.assemblyai.com/v2/upload",
    audioData,
    { headers: assemblyHeaders }
  );

  const transcriptRes = await axios.post(
    "https://api.assemblyai.com/v2/transcript",
    {
      audio_url: uploadRes.data.upload_url,
      speech_model: "universal",
    },
    { headers: assemblyHeaders }
  );

  const transcriptId = transcriptRes.data.id;

  // Polling until complete
  while (true) {
    const pollRes = await axios.get(
      `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
      { headers: assemblyHeaders }
    );

    if (pollRes.data.status === "completed") return pollRes.data.text;
    if (pollRes.data.status === "error")
      throw new Error(pollRes.data.error);

    await new Promise((res) => setTimeout(res, 3000));
  }
}

/* ---------------------------------------------------
   CHAT FUNCTION (REUSED BY /chat & /api/audio)
--------------------------------------------------- */
async function generateChatResponse(userMessage) {
  const completion = await openrouter.post("/chat/completions", {
    model: "openrouter/polaris-alpha",
    messages: [
      {
        role: "system",
        content: `You are an AI assistant for business, banking, and portfolio interactions.
        You MUST reply with ONLY valid JSON.
        No backticks. No markdown. No explanations. No extra words.
        Your output must be a JSON ARRAY named "messages" with 1 to 3 objects.
        Each object MUST contain:
        "text": string
          "facialExpression": "smile" | "sad" | "angry" | "surprised" | "funnyFace" | "default"
        "animation": one of the following EXACT values:
        [
        "Breathing idle",
        "dance(1)",
        "dance(2)",
        "dance(3)",
        "Disappointed(1)",
        "Happy Idle(1)",
        "hi bye",
        "idle 6",
        "Idle(1)",
        "Idle(2)",
        "Idle(3)",
        "idle(5)",
        "sad idle",
        "salute",
        "sitting talking 1",
        "sitting talking 2",
        "sitting talking 3",
        "standing arguring",
        "talking",
        "talking 1",
        "talking 2",
        "talking 3",
        "talking 4",
        "telling secret",
        "yelling"
        ]
        RULES:
        Do NOT output anything except the JSON array.
        Do NOT say "json".
        Do NOT wrap output in backticks.
        Do NOT exceed 3 message objects.
        Make responses professional, helpful, and suitable for any conversations.
        Example format (DO NOT COPY THIS CONTENT, only follow structure):
        [
        {
        "text": "example text",
        "facialExpression": "smile",
        "animation": "Idle(1)"
        },
        {
        "text": "example text 2",
        "facialExpression": "sad",
        "animation": "Disappointed(1)"
        },
        {
        "text": "example text 3",
        "facialExpression": "angry",
        "animation": "standing arguring"
        }
        ]`,
      },
      { role: "user", content: userMessage },
    ],
  });

  let messages = JSON.parse(completion.data.choices[0].message.content);
  if (messages.messages) messages = messages.messages;

  // Generate ElevenLabs + LipSync
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const fileName = `audios/message_${i}.mp3`;

    await voice.textToSpeech(
      elevenLabsApiKey,
      voiceID,
      fileName,
      msg.text
    );

    await lipSyncMessage(i);

    msg.audio = await audioFileToBase64(fileName);
    msg.lipsync = await readJsonTranscript(`audios/message_${i}.json`);
  }

  return { messages };
}

/* ---------------------------------------------------
   /chat (TEXT CHAT)
--------------------------------------------------- */
app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    if (!userMessage) return res.status(400).json({ error: "Message missing" });

    const finalResponse = await generateChatResponse(userMessage);

    res.json(finalResponse);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Chat failed" });
  }
});

/* ---------------------------------------------------
   /api/audio (AUDIO → TEXT → CHAT)
--------------------------------------------------- */
app.post("/api/audio", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ error: "No audio uploaded" });

    const file = req.file.path;

    console.log("✅ Audio uploaded:", file);

    // STEP 1 — Convert audio to text
    const text = await transcribeAudio(file);
    console.log("✅ Transcription:", text);

    // STEP 2 — Use chat logic with transcribed text
    const finalResponse = await generateChatResponse(text);

    res.json({
      input_text: text,
      ...finalResponse,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Audio processing failed" });
  }
});

/* ---------------------------------------------------
   START SERVER
--------------------------------------------------- */
app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});
