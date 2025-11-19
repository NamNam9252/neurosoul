# 🧠 NeuroSoul — Interactive 3D AI Chatbot

> **Note:** This README has been tailored to document the complete NeuroSoul project including the backend `index.js` file implementation. It covers installation, configuration, API endpoints, lip-sync and audio processing details, and comprehensive troubleshooting steps.

## 🧠 Project Summary

NeuroSoul is an advanced web application that couples a **3D interactive avatar** with powerful **AI-driven conversational abilities**. The backend (`index.js`) handles chat completions (via OpenRouter), speech-to-text (AssemblyAI), text-to-speech (ElevenLabs), and automatic lip-sync generation (Rhubarb + FFmpeg). The frontend (React + R3F) presents the 3D avatar and the chat UI.

This README provides comprehensive documentation covering **backend behavior**, **frontend architecture**, **API endpoints**, **setup instructions**, and **deployment guidance** as implemented in the complete project.

## ✨ Key Features

- 🤖 **Custom AI Companions** - Configure personalized AI chatbots with custom system prompts and diverse model support
- 🎭 **Interactive 3D Avatars** - Real-time 3D character models with gesture animations and automatic lip-sync using Three.js and React Three Fiber
- 🎤 **Voice Input/Output** - Speech-to-text recognition (AssemblyAI) and realistic text-to-speech synthesis (ElevenLabs)
- 🧠 **Advanced AI Models** - Powered by OpenRouter for diverse AI model access (GPT-4, Claude, Mistral, etc.)
- 🎬 **Automatic Lip-Sync** - Real-time phonetic animation generation using Rhubarb Lip Sync + FFmpeg
- 🎨 **Modern UI** - Beautiful, responsive interface built with React, Vite, and Tailwind CSS
- 💾 **Session Management** - Store configurations and chat history in browser localStorage
- 🔧 **Customizable Settings** - Easy configuration panel for API keys and model selection
- 📝 **Structured JSON Responses** - AI responses include text, facial expressions, animations, and synchronized audio
- ⚡ **Real-time Processing** - WebSocket-ready architecture with base64 audio encoding for seamless playback

---

## 🔑 Key Backend Features (from `index.js`)

* **`POST /chat`** — Text-only chat endpoint with structured JSON responses.

* **`POST /api/audio`** — Upload audio (multipart/form-data). The server:
  1. Saves the uploaded audio to `audios/`
  2. Sends it to AssemblyAI for accurate transcription
  3. Sends the transcribed text to OpenRouter for structured JSON responses
  4. Uses ElevenLabs to synthesize each message text to MP3
  5. Runs FFmpeg to convert MP3 → WAV, then Rhubarb (rhubarb.exe) to create phonetic lipsync JSON
  6. Returns a complete JSON payload containing `input_text` and `messages` (each with `text`, `facialExpression`, `animation`, `audio` (base64), and `lipsync`)

* **Lip-sync Generation** — Uses `ffmpeg` and `bin\r\rhubarb.exe` to automatically generate phonetic mouth shapes matched to audio.

* **Audio Storage** — All generated files stored in `audios/` directory:
  - `message_<i>.mp3` — synthesized TTS file
  - `message_<i>.wav` — ffmpeg converted wav
  - `message_<i>.json` — rhubarb phonetic output (lipsync)

* **Structured Responses** — Every AI response includes:
  ```json
  {
    "text": "AI response text",
    "facialExpression": "smile|neutral|excited",
    "animation": "Idle(1)|Talk|Gesture",
    "audio": "base64_encoded_mp3",
    "lipsync": { /* phonetic timing data */ }
  }
  ```

---

## 📋 System Architecture

### Frontend Stack
- **React 18** - UI framework
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Three.js** - 3D graphics library
- **React Three Fiber** - React renderer for Three.js
- **React Three Drei** - Useful helpers for R3F
- **React Router** - Client-side routing
- **Leva** - UI component library for debug panels

### Backend Stack
- **Node.js** - Server runtime (v16+)
- **Express.js** - Web framework with CORS support
- **OpenRouter API** - AI model integration (GPT-4, Claude, Mistral, etc.)
- **ElevenLabs API** - Premium text-to-speech synthesis
- **AssemblyAI API** - Accurate speech-to-text transcription
- **FFmpeg** - Audio format conversion (MP3 → WAV)
- **Rhubarb Lip Sync** - Phonetic lip-sync animation generation
- **Multer** - Multipart/form-data file upload handling
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management
- **fs-extra** - Enhanced file system operations
- **axios** - HTTP client for API calls
- **elevenlabs-node** - ElevenLabs client library

### AI & Voice Services
- **OpenRouter** - Access to multiple LLMs (GPT-4, Claude 3, Mistral, and 100+ models)
- **ElevenLabs** - Premium text-to-speech with multiple voices and languages
- **AssemblyAI** - Accurate speech recognition with real-time transcription
- **Rhubarb Lip Sync** - Automated mouth animation matching to audio

---

## 📦 Dependencies & Requirements

### Backend Dependencies

Backend must install these packages (as used in `index.js`):

```bash
npm install express cors dotenv multer axios elevenlabs-node fs-extra
```

**Package versions** (from package.json):
- `express` ^4.18.2
- `cors` ^2.8.5
- `dotenv` ^16.3.1
- `multer` ^2.0.2
- `axios` (latest)
- `elevenlabs-node` ^1.2.0
- `fs-extra` (latest)
- `nodemon` ^3.0.1 (dev only)

> Ensure you are using **Node 16 or higher**.

### External Tools (Required)

* **FFmpeg** — must be installed and available on `PATH`
  - Used to convert MP3 → WAV for Rhubarb processing
  - Windows: Install via `chocolatey` (`choco install ffmpeg`) or `scoop install ffmpeg`)
  - macOS: `brew install ffmpeg`
  - Linux: `apt-get install ffmpeg` or equivalent

* **Rhubarb Lip Sync** — executable expected at `bin\r\rhubarb.exe`
  - Download from: [https://github.com/DanielSWolf/rhubarb-lip-sync](https://github.com/DanielSWolf/rhubarb-lip-sync)
  - Extract and place `rhubarb.exe` in your project's `bin/r/` directory
  - Must be executable from the backend environment

**Verify installations:**
```bash
ffmpeg -version
# Should output FFmpeg version info

# Rhubarb (from project root)
.\bin\r\rhubarb.exe --version
# Should output Rhubarb version info
```

---

## 🚀 Quick Start Guide

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Comes with Node.js
- **Git** - [Download](https://git-scm.com/)

### Step 1: Clone the Repository

```bash
git clone https://github.com/namnam9252/neurosoul.git
cd neurosoul
```

### Step 2: Setup Backend

#### 2.1 Navigate to backend directory
```bash
cd backend
```

#### 2.2 Install dependencies
```bash
npm install
```

#### 2.2.1 Verify External Tools

Before running the server, ensure FFmpeg and Rhubarb are installed:

```bash
# Check FFmpeg
ffmpeg -version

# Check Rhubarb (from project root)
.\bin\r\rhubarb.exe --version
```

If either tool is missing, install as per the **Dependencies & Requirements** section above.

#### 2.3 Create `.env` file in backend directory

Create a file named `.env` in the `backend` folder with the following content:

```env
# OpenRouter API Key (for AI models - REQUIRED)
# Get it from: https://openrouter.ai/
OPENROUTER_API_KEY=sk_xxxxxxxxxxxxxxxxxx

# ElevenLabs API Key (for text-to-speech - REQUIRED)
# Get it from: https://elevenlabs.io/
ELEVEN_LABS_API_KEY=xxx_xxxxxxxxxxxxxxxx

# AssemblyAI API Key (for speech-to-text - REQUIRED)
# Get it from: https://www.assemblyai.com/
ASSEMBLYAI_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxx

# Backend Configuration
PORT=3000
NODE_ENV=development
```

**Important Notes:**
- `OPENROUTER_API_KEY` — Used to call OpenRouter `/chat/completions` with structured JSON prompts
- `ASSEMBLYAI_API_KEY` — Used to upload audio and obtain accurate transcription results
- `ELEVEN_LABS_API_KEY` — Used for high-quality text-to-speech synthesis
- Never commit `.env` to Git — add to `.gitignore`
- Port defaults to 3000 if not specified

#### 2.4 Start the backend server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The backend will run on `http://localhost:3000`

### Step 3: Setup Frontend

#### 3.1 Open a new terminal and navigate to frontend directory
```bash
cd frontend
```

#### 3.2 Install dependencies
```bash
npm install
```

#### 3.3 Create `.env` file in frontend directory

Create a file named `.env` in the `frontend` folder:

```env
# Backend API URL
VITE_API_URL=http://localhost:3000
```

#### 3.4 Start the development server

```bash
npm run dev
```

The frontend will typically run on `http://localhost:5173` (Vite's default)

### Step 4: Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

---

## 📖 Project Structure

```
neurosoul/
├── backend/
│   ├── index.js                 # Main server entry point with all endpoints
│   ├── server.js               # Express server configuration
│   ├── main.js                 # AssemblyAI speech-to-text logic
│   ├── tts.js                  # Text-to-Speech utility
│   ├── package.json            # Backend dependencies
│   ├── .env                    # Environment variables (DO NOT COMMIT)
│   ├── audios/                 # Generated audio files directory
│   │   ├── message_<i>.mp3     # Synthesized TTS files
│   │   ├── message_<i>.wav     # FFmpeg converted WAV files
│   │   └── message_<i>.json    # Rhubarb phonetic lipsync data
│   └── bin/
│       └── r/                  # Rhubarb lip-sync tool
│           └── rhubarb.exe     # Lip-sync executable (must be present)
│
├── frontend/
│   ├── index.html              # HTML entry point
│   ├── vite.config.js          # Vite configuration
│   ├── tailwind.config.js      # Tailwind CSS configuration
│   ├── postcss.config.js       # PostCSS configuration
│   ├── package.json            # Frontend dependencies
│   ├── src/
│   │   ├── main.jsx            # React entry point
│   │   ├── App.jsx             # Main app component with routing
│   │   ├── index.css           # Global styles
│   │   ├── pages/
│   │   │   ├── Home.jsx        # Landing page with 3D animations
│   │   │   ├── Bot.jsx         # Interactive 3D chatbot interface
│   │   │   └── ConfigPage.jsx  # Configuration & setup page
│   │   ├── components/
│   │   │   ├── Experience.jsx  # 3D scene setup (Three.js)
│   │   │   ├── Avatar.jsx      # 3D avatar component
│   │   │   └── UI.jsx          # Chat UI interface
│   │   ├── hooks/
│   │   │   └── useChat.jsx     # Chat context & logic
│   │   └── assets/             # Images, icons, etc.
│   └── public/
│       ├── models/             # 3D model files (GLB/GLTF)
│       └── animations/         # Animation assets
│
└── README.md                   # This file
```

---

## 🔑 API Keys Setup Guide

### 1. OpenRouter API Key (Required for AI)

1. Visit https://openrouter.ai/
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key
5. Copy and paste into `.env` as `OPENROUTER_API_KEY`

**Supported Models:**
- GPT-4 (OpenAI)
- Claude 3 (Anthropic)
- Mistral
- And many more...

### 2. ElevenLabs API Key (Required for Voice Output)

1. Visit https://elevenlabs.io/
2. Sign up for free account
3. Go to API section
4. Copy your API key
5. Add to `.env` as `ELEVEN_LABS_API_KEY`

**Features:**
- Premium voice quality
- Multiple voices and languages
- Real-time synthesis

### 3. AssemblyAI API Key (Required for Speech-to-Text)

1. Visit https://www.assemblyai.com/
2. Create a free account
3. Get your API key from dashboard
4. Add to `.env` as `ASSEMBLYAI_API_KEY`

**Features:**
- Accurate speech recognition
- Support for multiple languages
- Real-time transcription

### 4. Google Cloud Text-to-Speech (Optional)

1. Visit https://cloud.google.com/
2. Create a new project
3. Enable Text-to-Speech API
4. Create a service account and download JSON key
---

## 🔁 API Reference

### Backend Endpoints

#### `POST /chat`

**Description:** Send a text message to the AI and receive structured JSON messages with audio and lip-sync data.

**Request:**
```bash
curl -X POST "http://localhost:3000/chat" \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello! How are you?"}'
```

**Request Body:**
```json
{
  "message": "Your text message here",
  "sys_prompt": "Optional custom system prompt"
}
```

**Success Response:** `200 OK`
```json
{
  "messages": [
    {
      "text": "AI response text here",
      "facialExpression": "smile",
      "animation": "Idle(1)",
      "audio": "base64_encoded_mp3_audio_data",
      "lipsync": {
        "metadata": { "soundFile": "message.wav" },
        "mouthCues": [
          { "start": 0.0, "end": 0.1, "value": "A" },
          { "start": 0.1, "end": 0.2, "value": "E" }
        ]
      }
    }
  ]
}
```

**Response Format Details:**
- `text` — AI response message
- `facialExpression` — Emotion/expression type (smile, neutral, excited, sad, etc.)
- `animation` — Animation state (Idle, Talk, Gesture, etc.)
- `audio` — Base64 encoded MP3 audio for speech playback
- `lipsync` — Rhubarb-generated phonetic timing data for mouth animation

> The backend enforces that OpenRouter responses are **ONLY** valid JSON. The system prompt instructs the AI model to return a JSON array with 1–3 response objects.

---

#### `POST /api/audio`

**Description:** Upload a recorded audio file. The backend will transcribe it (AssemblyAI), generate an AI response, synthesize TTS, and create lip-sync data.

**Request:**
```bash
curl -X POST "http://localhost:3000/api/audio" \
  -F "audio=@recording.webm"
```

**Expected Form Data:**
- `audio` (file) — Audio file in any format (webm, mp3, wav, etc.)

**Success Response:** `200 OK`
```json
{
  "input_text": "Transcribed text from the user's audio",
  "messages": [
    {
      "text": "AI response text",
      "facialExpression": "smile",
      "animation": "Idle(1)",
      "audio": "base64_encoded_mp3",
      "lipsync": { /* phonetic data */ }
    }
  ]
}
```

**Processing Pipeline:**
1. File uploaded to `audios/` directory
2. AssemblyAI transcribes audio → `input_text`
3. OpenRouter generates structured response
4. ElevenLabs synthesizes each message → MP3
5. FFmpeg converts MP3 → WAV
6. Rhubarb generates phonetic lipsync data
7. Complete response returned with base64 audio

**File Handling:**
- Uploaded files saved as: `uploaded_<timestamp>.<ext>`
- Generated files saved as: `message_<index>.{mp3,wav,json}`
- All files in `audios/` directory

---

### Response Structure Reference

Every message object follows this structure:

```typescript
interface MessageResponse {
  text: string;                    // AI response text
  facialExpression: string;        // Emotion type
  animation: string;               // Animation state
  audio: string;                   // Base64 MP3 audio
  lipsync: {
    metadata: { soundFile: string };
    mouthCues: Array<{
      start: number;              // Time in seconds
      end: number;                // Time in seconds
      value: string;              // Mouth shape (A, E, I, O, U, etc.)
    }>;
  };
}
```

---

## 🎮 Usage Guide

### Home Page

- View the project overview with animated 3D particles
- Learn about NeuroSoul's features
- Navigate to configuration or bot pages

### Configuration Page (`/config`)

1. **Select or Upload an Avatar Model**
   - Choose from available 3D models
   - Upload your own GLB/GLTF models
   - Preview the model in real-time

2. **Configure AI Personality**
   - Set custom system prompt (personality)
   - Select AI model from available options
   - Test the configuration

3. **Save Configuration**
   - Settings are stored in browser localStorage
   - Click "Start Chatting" to proceed

### Bot Page (`/bot`)

1. **Voice Input**
   - Click microphone button to start voice recording
   - Speak naturally to your AI companion
   - Release to send your message

2. **Text Input**
   - Type messages in the text input field
   - Press Enter or click Send button

3. **Voice Output**
   - AI responses are automatically converted to speech
   - Avatar performs lip-sync animations
   - Listen to the response or read the text

4. **Camera Control**
   - Orbit controls to rotate around avatar
   - Auto-focus when avatar is speaking
   - Manual camera adjustment available

---

## 🛠️ Development Commands

### Backend Commands

```bash
# Start development server (with auto-reload)
npm run dev

# Start production server
npm start
```

### Frontend Commands

```bash
# Start development server
npm run dev

# Build for production
npm build

# Preview production build
npm run preview
```

---

## 📦 Adding 3D Models

### Supported Formats
- **.glb** (Binary GLTF) - Recommended
- **.gltf** (Text GLTF)
- **.usdz** (Universal Scene Description)

### How to Add Models

1. Place 3D model files in `frontend/public/models/` directory
2. In ConfigPage, the app will detect and list available models
3. Models are automatically scaled and centered
4. Click to preview before selecting

### Model Requirements

- **Format**: Binary GLB (best performance)
- **Size**: < 50MB (recommended < 10MB)
- **Scale**: Around 1-2m tall (avatar size)
- **Rigging**: Should have skeleton for animations (optional)

---

## 🎨 Customization

### Changing Avatar Appearance

Edit `frontend/src/components/Avatar.jsx`:
```jsx
// Modify material colors, lighting, and effects
```

### Customizing UI Theme

Edit `frontend/tailwind.config.js` and `frontend/src/index.css`:
```javascript
// Change colors, fonts, and spacing
```

### Modifying AI System Prompts

In ConfigPage, customize the system prompt to define:
- Personality traits
- Speaking style
- Knowledge domain
- Behavior guidelines

Example:
```
You are a friendly AI assistant named Luna. You're knowledgeable, 
helpful, and speak in a warm, conversational tone. Keep responses 
concise but engaging.
```

---

## 🐛 Troubleshooting & Common Issues

### Backend not connecting

**Issue**: Frontend shows "Cannot connect to server" or connection error
- ✅ Ensure backend is running on `http://localhost:3000`
- ✅ Check `VITE_API_URL` in frontend `.env` matches backend URL
- ✅ Verify CORS is enabled (it's in `index.js`)
- ✅ Check browser console (F12) for specific errors
- ✅ Verify firewall isn't blocking port 3000
- ✅ Try: `curl http://localhost:3000/` from terminal

### API Key errors

**Issue**: "Invalid API Key", "Unauthorized", or 401 errors
- ✅ Verify API keys are correctly copied from provider websites
- ✅ Ensure `.env` file is in backend root directory
- ✅ Restart backend server after changing `.env` (critical!)
- ✅ Check if API keys have proper permissions/quotas
- ✅ Ensure no extra spaces or quotes in `.env` values
- ✅ Verify each service is active (not suspended)

**API Key Troubleshooting by Service:**
- **OpenRouter**: Visit https://openrouter.ai/account to verify key
- **ElevenLabs**: Check subscription status and character limits
- **AssemblyAI**: Verify API key in account settings

### FFmpeg and Rhubarb errors

**Issue**: "ffmpeg command not found" or "Rhubarb not found"
- ✅ Verify FFmpeg is installed: `ffmpeg -version`
- ✅ Verify Rhubarb is at `bin/r/rhubarb.exe`: `.\bin\r\rhubarb.exe --version`
- ✅ Add FFmpeg to PATH if not installed globally
- ✅ Ensure Rhubarb file is executable (not corrupted/quarantined)
- ✅ On Windows, check antivirus isn't blocking execution

**Windows Installation:**
```bash
# Using Chocolatey
choco install ffmpeg

# Using Scoop
scoop install ffmpeg

# Or download from https://ffmpeg.org/download.html
```

### Voice not working

**Issue**: Text-to-speech or speech-to-text not functioning
- ✅ Check ElevenLabs API key is valid and has credits
- ✅ Verify browser microphone permissions (check browser settings)
- ✅ Test each API individually before running full flow
- ✅ Check console for specific error messages
- ✅ AssemblyAI: Ensure audio format is supported
- ✅ ElevenLabs: Verify voice ID exists (e.g., `Awx8TeMHHpDzbm42nIB6`)
- ✅ Try a simple test: `POST /chat` with text only

### 3D Avatar not rendering

**Issue**: No avatar visible on bot page or blank screen
- ✅ Ensure 3D model file exists in `frontend/public/models/`
- ✅ Check file is valid GLB format (not corrupted)
- ✅ Verify model isn't too large (> 50MB)
- ✅ Check browser console (F12) for WebGL errors
- ✅ Try opening browser's WebGL diagnostic: https://www.khronos.org/webgl/
- ✅ Verify model has proper geometry/materials

### Slow performance / Lag / Stuttering

**Issue**: Lag or stuttering in 3D rendering or audio playback
- ✅ Reduce particle count in `Experience.jsx` (default: 5000)
- ✅ Optimize 3D model size (use lower-poly models)
- ✅ Close unnecessary browser tabs and applications
- ✅ Check GPU usage in browser DevTools (Ctrl+Shift+I → Performance)
- ✅ Disable debug panels: Remove `<Leva hidden />` or set `hidden={true}`
- ✅ Reduce animation frame rate if needed
- ✅ Use production build in frontend

### Lip-sync not synchronizing

**Issue**: Mouth movements don't match audio
- ✅ Verify Rhubarb output JSON is being generated
- ✅ Check console for Rhubarb execution errors
- ✅ Ensure WAV file is being created (check `audios/message_<i>.wav`)
- ✅ Verify audio timing data in lipsync JSON
- ✅ Check Avatar component is using lipsync data correctly

### Large audio files failing

**Issue**: AssemblyAI upload fails for large audio files
- ✅ Compress audio before uploading
- ✅ Limit recording length to < 5 minutes initially
- ✅ Verify AssemblyAI quota hasn't been exceeded
- ✅ Check file format support (MP3, WAV, WEBM all supported)

### Transcription returning empty

**Issue**: AssemblyAI returns no transcription text
- ✅ Verify audio file has actual speech content
- ✅ Increase quiet audio recording level
- ✅ Try a different audio format (WAV vs MP3)
- ✅ Check AssemblyAI response status
- ✅ Verify API key hasn't reached daily limits

### Invalid model responses from AI

**Issue**: "JSON Parse Error" or malformed AI responses
- ✅ Check OpenRouter is returning valid JSON
- ✅ Verify system prompt is being sent correctly
- ✅ Check selected model supports structured JSON output
- ✅ Try a different model via OpenRouter dashboard
- ✅ Inspect raw response in browser DevTools Network tab

### File permissions errors

**Issue**: "Permission denied" or "Cannot write to audios/"
- ✅ Ensure `audios/` directory exists and is writable
- ✅ Verify Node.js process has write permissions
- ✅ On Linux/Mac: `chmod 755 audios/`
- ✅ Ensure no files are locked by another process

---

## 📱 Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ Full | Recommended |
| Firefox | ✅ Full | Recommended |
| Safari | ✅ Full | Requires iOS 14.5+ for WebGL2 |
| Edge | ✅ Full | Chromium-based |
| Safari Mobile | ⚠️ Limited | Speech API may be limited |

---

## 🔐 Security Best Practices

1. **Never commit `.env` files** - Add to `.gitignore`
2. **Keep API keys secure** - Rotate regularly
3. **Use environment variables** - Never hardcode secrets
4. **Validate user input** - Backend validates all requests
5. **Use HTTPS in production** - Required for microphone access
6. **Implement rate limiting** - Add to backend for production
7. **Authenticate users** - Add user auth for multi-user setup

---

## 🔐 Security & Production Best Practices

### Critical Security Guidelines

1. **Never Commit Secrets**
   - Add backend `.env` to `.gitignore`
   - Use environment variable managers in production
   - Rotate API keys regularly

2. **API Key Security**
   - Keep all API keys confidential
   - Use separate keys for different environments (dev, staging, prod)
   - Monitor API usage for suspicious activity
   - Set rate limits on API endpoints

3. **HTTPS in Production**
   - Required for microphone access in browsers
   - Use SSL certificates (Let's Encrypt for free)
   - Enforce HTTPS redirects

4. **Input Validation**
   - Validate all user uploads (file type, size)
   - Sanitize text input from users
   - Limit file sizes: `maxSize: 50MB` recommended
   - Validate audio format before processing

5. **Rate Limiting & Throttling**
   - Implement rate limiting in production
   - Protect `/api/audio` endpoint (expensive operation)
   - Add authentication if multi-user
   - Example: `npm install express-rate-limit`

6. **File Storage**
   - In production, use cloud storage (AWS S3, Google Cloud Storage)
   - Don't rely on local `audios/` directory
   - Implement cleanup for old audio files
   - Encrypt sensitive audio data at rest

7. **Database Security** (if added)
   - Use parameterized queries (prevent SQL injection)
   - Hash user passwords
   - Implement proper access controls

8. **CORS Configuration**
   - Configure CORS properly: `origin: process.env.FRONTEND_URL`
   - Don't use wildcard `*` in production
   - Specify allowed headers and methods

### Production Deployment Checklist

- [ ] Remove debug logging
- [ ] Set `NODE_ENV=production`
- [ ] Configure HTTPS/SSL
- [ ] Implement rate limiting
- [ ] Add request logging
- [ ] Setup error monitoring (Sentry, etc.)
- [ ] Backup database regularly
- [ ] Monitor API quotas
- [ ] Setup alerts for errors
- [ ] Test all endpoints thoroughly
- [ ] Add authentication if needed
- [ ] Implement CORS restrictions

---

## 🛠️ Suggested Improvements (Quick Wins)

### Backend Improvements

1. **Make Port Configurable**
   ```javascript
   const port = process.env.PORT || 3000;
   ```
   Currently hardcoded to 3000, should read from `.env`

2. **Improve Transcription Polling**
   ```javascript
   // Replace blocking while(true) loop with timeout/backoff
   let attempts = 0;
   const maxAttempts = 60;
   const pollWithBackoff = async () => {
     // Exponential backoff: 1s, 2s, 4s, 8s...
   };
   ```

3. **Better Error Handling**
   ```javascript
   // Add structured error responses
   res.status(500).json({ 
     error: "Specific error message",
     code: "ERROR_CODE"
   });
   ```

4. **Cross-Platform Rhubarb Support**
   ```javascript
   // Use path.join() instead of hardcoded Windows paths
   const rhubarb = path.join(__dirname, 'bin', 'r', 'rhubarb.exe');
   ```

5. **Cloud Storage for Audio Files**
   ```javascript
   // Use AWS S3 or Google Cloud Storage
   // Avoid local disk for production
   ```

6. **Structured Logging**
   ```javascript
   // Add winston or pino for better logging
   logger.info('Message processed', { 
     messageId, 
     processingTime 
   });
   ```

7. **Request Validation Schema**
   ```javascript
   // Use joi or zod for input validation
   const schema = joi.object({
     message: joi.string().required(),
     sys_prompt: joi.string().optional()
   });
   ```

### Frontend Improvements

1. **Error Boundary Component**
   - Catch rendering errors gracefully
   - Show user-friendly error messages

2. **Loading States**
   - Add skeleton loaders while processing
   - Show progress for audio upload/processing

3. **Offline Detection**
   - Detect when offline
   - Queue messages when offline
   - Sync when reconnected

4. **Service Worker**
   - Cache assets for offline access
   - Background sync for messages

---

## 🚀 Deployment Guide

### Deploy Frontend

**Using Vercel:**
```bash
npm i -g vercel
vercel
```

**Using Netlify:**
```bash
npm i -g netlify-cli
netlify deploy
```

**Using GitHub Pages:**
```bash
npm run build
# Deploy dist/ folder to GitHub Pages
```

### Deploy Backend

**Using Railway:**
1. Connect GitHub repo
2. Set environment variables
3. Deploy main branch

**Using Render:**
1. Create new Web Service
2. Connect GitHub repo
3. Add environment variables
4. Deploy

**Using Heroku:**
```bash
heroku create your-app-name
git push heroku main
```

---

## 📊 Performance Optimization

### Frontend Optimization
- ✅ Code splitting with React lazy loading
- ✅ Image optimization for faster loading
- ✅ Three.js shader optimization
- ✅ Minimize re-renders with React context
- ✅ Use production build for deployment

### Backend Optimization
- ✅ API response caching
- ✅ Connection pooling
- ✅ Efficient error handling
- ✅ Request validation

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📁 File & Directory Expectations

### Required Backend Directories & Files

The backend expects the following structure to function properly:

```
backend/
├── .env                    # REQUIRED: Environment variables (not in Git)
├── index.js               # Main server entry point
├── audios/                # REQUIRED: Directory for audio files (auto-created if missing)
│   ├── message_0.mp3      # Synthesized TTS output
│   ├── message_0.wav      # FFmpeg converted WAV (for Rhubarb)
│   └── message_0.json     # Rhubarb phonetic lipsync output
├── bin/
│   └── r/
│       └── rhubarb.exe    # REQUIRED: Rhubarb lip-sync executable
└── package.json
```

### Critical Requirements

1. **`bin/r/rhubarb.exe`** — MUST exist and be executable
   - Download from: https://github.com/DanielSWolf/rhubarb-lip-sync/releases
   - Extract and place in `bin/r/` directory
   - Test: `.\bin\r\rhubarb.exe --version`

2. **`audios/` Directory** — MUST be writable
   - Backend creates if missing
   - Contains all generated audio and lipsync files
   - Must have sufficient disk space (typically < 10MB per audio)

3. **`.env` File** — MUST NOT be committed to Git
   - Contains sensitive API keys
   - Add to `.gitignore`
   - Required before starting server

4. **FFmpeg** — MUST be installed globally
   - Verify: `ffmpeg -version`
   - Must be on system PATH
   - Required for MP3 → WAV conversion

### Audio File Lifecycle

When a user sends an audio message via `POST /api/audio`:

1. File uploaded: `audios/uploaded_<timestamp>.<ext>`
2. Transcribed by AssemblyAI
3. Response generated by OpenRouter
4. Synthesized by ElevenLabs: `audios/message_<i>.mp3`
5. Converted by FFmpeg: `audios/message_<i>.wav`
6. Processed by Rhubarb: `audios/message_<i>.json`
7. All files returned in response

Files accumulate over time — consider cleanup strategy for production.

---

## 📝 License

This project is licensed under the MIT License - see LICENSE.md file for details.

---

## 💡 Tips & Tricks

### Pro Tips for Best Experience

1. **Voice Quality**: Use a quiet environment with a good microphone for best speech recognition
2. **Model Selection**: Choose detailed models with proper rigging for better animations
3. **System Prompts**: Be specific in system prompts for better AI personality
4. **API Quotas**: Monitor API usage to avoid unexpected charges
5. **Local Hosting**: For development, use localhost with no SSL required
6. **Performance**: Close other applications for smoother 3D rendering

### Advanced Configuration

- Modify audio playback speed in `UI.jsx`
- Adjust camera zoom levels in `Experience.jsx`
- Customize lip-sync parameters in `Avatar.jsx`
- Change particle effects in `Home.jsx`

---

## 🆘 Support & Resources

### Documentation Links

- **OpenRouter API Docs**: https://openrouter.ai/docs
- **ElevenLabs API Docs**: https://elevenlabs.io/docs
- **AssemblyAI API Docs**: https://www.assemblyai.com/docs
- **Three.js Docs**: https://threejs.org/docs/
- **React Three Fiber Docs**: https://docs.pmnd.rs/react-three-fiber/
- **Rhubarb Lip Sync**: https://github.com/DanielSWolf/rhubarb-lip-sync
- **FFmpeg Documentation**: https://ffmpeg.org/documentation.html

### Getting Help

- **GitHub Issues**: Report bugs and feature requests
- **Stack Overflow**: Tag `neurosoul`, `three.js`, `react`
- **Discord Communities**: Join Three.js and React communities
- **Check Inline Comments**: Source code contains detailed implementation notes

### Useful Tools

- **Postman**: Test backend endpoints (`https://www.postman.com/`)
- **VS Code REST Client**: Test API endpoints inline in VS Code
- **Browser DevTools**: Debug frontend issues (F12)
- **Lighthouse**: Audit performance and accessibility

---

## 📞 Contact & Social

- **Author**: Naman Goyal
- **Email**: contact@Naman Goyal.dev
- **GitHub**: [github.com/namnam9252](https://github.com/namnam9252)
- **Project**: [github.com/NamNam9252/neurosoul](https://github.com/NamNam9252/neurosoul)

---

## 🙏 Acknowledgments & Attribution

- **Three.js** — Amazing 3D graphics library and community
- **React Three Fiber** — Making Three.js accessible with React
- **OpenRouter** — Providing unified access to multiple AI models
- **ElevenLabs** — Powerful and realistic text-to-speech technology
- **AssemblyAI** — Accurate speech-to-text transcription
- **Rhubarb Lip Sync** — Automated phonetic lip-sync generation
- **FFmpeg** — Robust audio/video processing tool
- **Tailwind CSS** — Utility-first CSS framework
- **Vite** — Next-generation frontend build tool
- **React & React Router** — Frontend framework and routing
- **Leva** — Interactive UI controls library

---

## 📊 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
│  ┌──────────────┐  ┌──────────┐  ┌────────────────────────┐ │
│  │   Home Page  │  │ConfigPage│  │   Bot Page (R3F)       │ │
│  │  (3D Effects)│  │ (Setup)  │  │  (3D Avatar + Chat UI) │ │
│  └──────────────┘  └──────────┘  └────────────────────────┘ │
│           │              │                    │               │
└───────────┼──────────────┼────────────────────┼───────────────┘
            │              │                    │
            └──────────────┼────────────────────┘
                           │
                    (HTTP POST/GET)
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                  Backend (Node.js/Express)                   │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  POST /chat       → Text-only chat endpoint             │  │
│  │  POST /api/audio  → Audio upload + full processing      │  │
│  └────────────────────────────────────────────────────────┘  │
│           │                          │                        │
│    ┌──────▼────────┐         ┌──────▼──────────┐             │
│    │  OpenRouter   │         │  AssemblyAI     │             │
│    │  (AI Response)│         │  (Transcription)│             │
│    └──────────────┘         └─────────────────┘             │
│           │                          │                        │
│    ┌──────▼──────────┐         ┌────▼──────────┐            │
│    │  ElevenLabs     │         │  FFmpeg       │            │
│    │  (TTS Synthesis)│         │  (MP3→WAV)    │            │
│    └──────┬──────────┘         └────┬──────────┘            │
│           │                         │                        │
│    ┌──────▼────────────────────────▼──────────┐             │
│    │  Rhubarb Lip Sync Generator              │             │
│    │  (Phonetic Mouth Animation Timing)       │             │
│    └──────────────────────────────────────────┘             │
│                     │                                        │
│    ┌────────────────▼────────────────┐                      │
│    │  Audio Output Directory         │                      │
│    │  - message_<i>.mp3              │                      │
│    │  - message_<i>.wav              │                      │
│    │  - message_<i>.json (lipsync)   │                      │
│    └─────────────────────────────────┘                      │
└──────────────────────────────────────────────────────────────┘
```

---

## 📄 .gitignore Template

```bash
# Environment variables (CRITICAL - never commit!)
.env
.env.local
.env.*.local

# Backend dependencies
node_modules/
package-lock.json
yarn.lock

# Audio files
audios/
*.mp3
*.wav
*.webm

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Build outputs
dist/
build/
.next/

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
```

---

## 🎯 Future Roadmap

### Short Term (Next 1-2 months)
- [ ] Multi-language support for speech/text
- [ ] Advanced animation system with Mixamo
- [ ] Custom voice training per avatar
- [ ] Better error recovery and retry logic

### Medium Term (Next 3-6 months)
- [ ] User authentication system
- [ ] Real-time collaboration features
- [ ] Mobile app (React Native)
- [ ] Advanced emotions/expressions system
- [ ] Avatar marketplace/store

### Long Term (6+ months)
- [ ] Video input support (deepfake-safe)
- [ ] Analytics dashboard
- [ ] Voice cloning
- [ ] Federated learning for privacy
- [ ] AR/VR support via WebXR

---

## 🎯 Future Roadmap

- [ ] Multi-language support
- [ ] Advanced animation system with Mixamo
- [ ] User authentication system
- [ ] Real-time collaboration features
- [ ] Mobile app (React Native)
- [ ] Advanced emotions/expressions
- [ ] Custom voice training
- [ ] Video input support
- [ ] Avatar marketplace
- [ ] Analytics dashboard

---

## 🙏 Acknowledgments

- **Three.js** - Amazing 3D graphics library
- **React Three Fiber** - Making Three.js accessible with React
- **OpenRouter** - Providing access to multiple AI models
- **ElevenLabs** - Powerful text-to-speech technology
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Next-generation frontend tooling

---

<div align="center">

**Made with ❤️ by Naman Goyal**

⭐ If you like this project, please star it on GitHub!

[⬆ back to top](#-neurosoul---interactive-3d-ai-chatbot)

</div>
