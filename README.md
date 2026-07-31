# StepWise - Socratic AI Tutor 🧠✨

**StepWise** is an intelligent, AI-powered tutoring application that employs the **Socratic method** to guide students to the correct answers, rather than simply giving them the solution. Built with a focus on deep conceptual understanding, StepWise acts as a personal tutor for math, physics, coding, and circuit analysis.

Designed to maximize educational impact, StepWise is fully powered by **Gemma 4** (`gemma-4-31b-it`).

## 🏆 Hackathon Focus
This project was built to heavily emphasize the capabilities of the Gemma model, maximizing technical integration and educational impact:
- **Gemma Integration (30%)**: Powered exclusively by the blazing fast `gemma-4-31b-it` model via the Gemini Developer API.
- **Impact (30%)**: Revolutionizes learning by preventing "answer-copying" and forcing active recall and problem-solving through Socratic nudges.
- **Technical Demo & Presentation (40%)**: Features a beautiful, highly-responsive React frontend with real-time streaming, chat history, and vision-based problem analysis.

---

## 🚀 Features

- **Socratic Guidance Engine**: The AI refuses to just hand over the final answer. It evaluates the student's input, identifies misconceptions, and provides targeted hints (Option A/B choices, 5-second clues) to guide the student forward.
- **Real-Time Streaming**: Tokens are streamed directly from the backend to the UI for a fast, conversational experience.
- **Vision Capabilities**: Upload handwritten math problems or circuit diagrams. The vision service parses the image and feeds the context directly into the Gemma reasoning engine.
- **Lightning Fast Inference**: Initially designed for local Ollama inference, the backend has been supercharged to use the Gemini `v1beta` API, unlocking the power of `gemma-4-31b-it` with zero hardware bottlenecks.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React + Vite + TypeScript
- **Styling**: Modern, responsive CSS with rich micro-animations and a premium dark mode aesthetic.
- **Key Components**: `SocraticChat.tsx` (handles the chat interface and SSE streaming), `visionService.ts` (handles image processing for visual questions).

### Backend
- **Framework**: FastAPI (Python)
- **AI Integration**: Google GenAI SDK (`google-genai`)
- **Model**: `gemma-4-31b-it` (running via the `v1beta` endpoint for maximum speed and capability)
- **Key Files**: 
  - `main.py`: The core FastAPI server handling streaming and chat endpoints.
  - `gemma_service.py`: The brain of the application. Contains the strict Socratic system prompts and interfaces with the Gemini API to stream structured JSON responses.

---

## 💻 Running the Project Locally

### Prerequisites
- Node.js (v18+)
- Python (3.9+)
- A Gemini API Key

### 1. Setup the Backend
Navigate to the `backend` directory and set up your Python environment:
```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the `backend` folder and add your Gemini API key:
```env
GEMINI_API_KEY=your_api_key_here
```

Start the FastAPI server:
```bash
python -m uvicorn main:app --reload --port 8000
```

### 2. Setup the Frontend
Open a new terminal and navigate to the project root:
```bash
npm install
npm run dev
```

The application will be running at `http://localhost:5173/`.

---

## 🧠 How the Socratic Engine Works
Instead of standard conversational AI, StepWise uses highly constrained Prompt Engineering and Grammar-Constrained Decoding principles. 
The backend forces the Gemma model to evaluate the user's state in a strict JSON format:
1. `misconception_type`: What is the user doing wrong?
2. `suggested_nudge`: What is the smallest hint we can give them?
3. `is_correct`: Did they finally solve the step?
4. `text`: The conversational response sent back to the user.

This strict parsing allows the UI to intelligently update its state, award points, and unlock the next steps in the student's learning journey!
