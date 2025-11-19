import axios from "axios";
import fs from "fs-extra";

const API_KEY = "AIzaSyByoKzV4dHP-Taa8YwK8wu1ZViIw6xWeDw"; // <<--- PUT YOUR KEY HERE

async function textToSpeech(text) {
  const url = `https://texttospeech.googleapis.com/v1beta1/text:synthesize?key=${API_KEY}`;

  const payload = {
  "audioConfig": {
    "audioEncoding": "LINEAR16",
    "pitch": 0,
    "speakingRate": 1
  },
  "input": {
    "text": text
  },
  "voice": {
    "languageCode": "en-IN",
    "name": "en-IN-Chirp3-HD-Achernar"
  }
}

  try {
    const response = await axios.post(url, payload);
    const audioBase64 = response.data.audioContent;

    // Convert Base64 to binary
    const audioBuffer = Buffer.from(audioBase64, "base64");

    // Save MP3 file
    fs.writeFileSync("output.mp3", audioBuffer);

    console.log("✅ Audio saved as output.mp3");
  } catch (error) {
    console.error("❌ Error:", error.response?.data || error.message);
  }
}

// ⬇️ Change the text here
textToSpeech("Hello, this is your Google Text to Speech audio.");
