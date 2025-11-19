import { exec } from "child_process";
import cors from "cors";
import dotenv from "dotenv";
import voice from "elevenlabs-node";
import express from "express";
import { promises as fs } from "fs";
import axios from "axios";

import multer from "multer";
import path from "path";

dotenv.config();

/* -------------------- OPENROUTER CLIENT -------------------- */
const openrouter = axios.create({
  baseURL: "https://openrouter.ai/api/v1",
  headers: {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
  },
});

/* -------------------- ELEVENLABS CONFIG -------------------- */
const elevenLabsApiKey = process.env.ELEVEN_LABS_API_KEY;
const voiceID = "Awx8TeMHHpDzbm42nIB6";

/* -------------------- EXPRESS APP -------------------- */
const app = express();
app.use(express.json());
app.use(cors());
// Set up multer for audio uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "audios/");
    },
    filename: (req, file, cb) => {
      // Save with timestamp and original extension
      const ext = path.extname(file.originalname) || ".webm";
      cb(null, `user_audio_${Date.now()}${ext}`);
    },
  }),
});
const port = 3000;

app.get("/", (req, res) => {
  res.send("Virtual Girlfriend (OpenRouter Version) Running ✅");
});

/* -------------------- LIST ELEVENLABS VOICES -------------------- */
app.get("/voices", async (req, res) => {
  res.send(await voice.getVoices(elevenLabsApiKey));
});

/* -------------------- EXEC SHELL COMMAND -------------------- */
const execCommand = (command) => {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout) => {
      if (error) reject(error);
      resolve(stdout);
    });
  });
};

/* -------------------- LIPSYNC PROCESS -------------------- */
const lipSyncMessage = async (message) => {
  const time = Date.now();
  console.log(`Starting conversion for message ${message}`);

  // Convert MP3 → WAV
  await execCommand(
    `ffmpeg -y -i audios/message_${message}.mp3 audios/message_${message}.wav`
  );

  console.log(`Conversion done in ${Date.now() - time}ms`);

  // Generate LipSync JSON
  await execCommand(
  `bin\\r\\rhubarb.exe -f json -o audios\\message_${message}.json audios\\message_${message}.wav -r phonetic`
);

  console.log(`Lip sync done in ${Date.now() - time}ms`);
};

/* -------------------- CHAT ENDPOINT -------------------- */
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;
  const systemMessage = req.body.sys_prompt || "no system prompt"; 
  await console.log("User Message:", systemMessage, userMessage);
  if (!userMessage) {
    res.send({
      messages: [
        {
          text: "Hey dear... How was your day?",
          audio: await audioFileToBase64("audios/intro_0.wav"),
          lipsync: await readJsonTranscript("audios/intro_0.json"),
          facialExpression: "smile",
          animation: "Talking_1",
        },
        {
          text: "I missed you so much... Please don't go for so long!",
          audio: await audioFileToBase64("audios/intro_1.wav"),
          lipsync: await readJsonTranscript("audios/intro_1.json"),
          facialExpression: "sad",
          animation: "Crying",
        },
      ],
    });
    return;
  }

  /* ✅ API KEY CHECK */
  if (!elevenLabsApiKey || !process.env.OPENROUTER_API_KEY) {
    res.send({
      messages: [
        {
          text: "Please my dear, don't forget to add your API keys!",
          audio: await audioFileToBase64("audios/api_0.wav"),
          lipsync: await readJsonTranscript("audios/api_0.json"),
          facialExpression: "angry",
          animation: "Angry",
        },
        {
          text: "You don't want to shock nazyx with a crazy bill, right?",
          audio: await audioFileToBase64("audios/api_1.wav"),
          lipsync: await readJsonTranscript("audios/api_1.json"),
          facialExpression: "smile",
          animation: "Laughing",
        },
      ],
    });
    return;
  }

  /* ✅ MAIN CHAT COMPLETION USING OPENROUTER */
  const completion = await openrouter.post("/chat/completions", {
    model: "openai/gpt-oss-120b", // You can change to llama-3.1, mixtral, qwen, etc
    messages: [
      {
        role: "system",
        content: systemMessage + `
-- ROLE --
keep your tone friendly and conneted
-- VERY IMPORTANT INSTRUCTION--
You MUST reply with ONLY PURE JSON. 
No backticks. No markdown. No explanations. No extra words.
If you include anything except valid JSON, the entire program will break.

The JSON must be an ARRAY named "messages".
 Maximum 3 objects.
 Each object MUST contain:
  - "text": string
  - "facialExpression": "smile" | "sad" | "angry" | "surprised" | "funnyFace" | "default"
  - "animation": "Breathing idle","dance(1)","dance(2)","dance(3)","Disappointed(1)","hi bye","idle 6","Idle(1)","Idle(2)","Idle(3)","idle(5)","sad idle","salute","sitting talking 1","sitting talking 2","sitting talking 3","standing arguring","talking","talking 1","talking 2","talking 3","talking 4","telling secret","yelling"

 OUTPUT FORMAT EXAMPLE (YOU MUST FOLLOW THIS EXACTLY):

[
  {
    "text": "Hi love, I missed you...",
    "facialExpression": "smile",
    "animation": "Talking_1"
  },
  {
    "text": "How was your day?",
    "facialExpression": "default",
    "animation": "Talking_0"
  }
]

 DO NOT return this example, Always generate different your own message.
 DO NOT wrap JSON inside backticks.
 DO NOT include the word 'json'.
  `
,
      },
      { role: "user", content: userMessage },
    ],
    max_tokens: 1000,
    temperature: 0.6,
  });
  await console.log(completion.message);
  /* ✅ PARSE AI RESPONSE */
  let messages = JSON.parse(completion.data.choices[0].message.content);
  if (messages.messages) messages = messages.messages;

  /* ✅ GENERATE AUDIO + LIPSYNC FOR EACH MESSAGE */
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];

    const fileName = `audios/message_${i}.mp3`;

    await voice.textToSpeech(elevenLabsApiKey, voiceID, fileName, message.text);

    await lipSyncMessage(i);

    message.audio = await audioFileToBase64(fileName);
    message.lipsync = await readJsonTranscript(`audios/message_${i}.json`);
  }

  res.send({ messages });
});

/* -------------------- AUDIO UPLOAD ENDPOINT -------------------- */
app.post("/api/audio", upload.single("audio"), async (req, res) => {
  // req.file contains the uploaded audio file
  if (!req.file) {
    return res.status(400).json({ error: "No audio file uploaded" });
  }
  // Optionally, you can process the audio or just acknowledge receipt
  // For now, just return the filename and success
  res.json({
    message: "Audio received and saved",
  });
});

/* -------------------- HELPERS -------------------- */
const readJsonTranscript = async (file) => {
  const data = await fs.readFile(file, "utf8");
  return JSON.parse(data);
};

const audioFileToBase64 = async (file) => {
  const data = await fs.readFile(file);
  return data.toString("base64");
};

/* -------------------- START SERVER -------------------- */
app.listen(port, () => {
  console.log(`✅ Virtual Girlfriend (OpenRouter Version) running on port ${port}`);
});
