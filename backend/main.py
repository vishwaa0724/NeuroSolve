"""
main.py
───────
StepWise Python FastAPI Backend
Runs on http://localhost:8000

Endpoints:
  GET  /api/status          → Ollama + backend health check
  POST /api/chat            → Non-streaming Socratic guidance
  POST /api/chat/stream     → Streaming Socratic guidance (SSE)
"""

import json
import time
from contextlib import asynccontextmanager
from typing import Optional, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

import gemma_service

# ── Status cache: re-check Ollama every 30s ──────────────────────────────────
_status_cache: dict = {}
_status_expires_at: float = 0.0


# ── App Setup ─────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    print("✅ StepWise Backend started on http://localhost:8000")
    yield
    print("🛑 StepWise Backend shutting down")


app = FastAPI(
    title="StepWise Socratic AI Backend",
    description="Python backend that integrates Gemma via Ollama for Socratic tutoring",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS: allow the Vite frontend on port 5173 ───────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response Models ────────────────────────────────────────────────
class ChatMessage(BaseModel):
    sender: str   # "student" | "gemma_tutor"
    text: str


class ChatRequest(BaseModel):
    problem_statement: str
    student_response: str
    history: List[ChatMessage] = []
    hint_level: int = 0
    stream: bool = False


# ── Helper: get cached Ollama status ─────────────────────────────────────────
async def get_status() -> dict:
    global _status_cache, _status_expires_at
    now = time.time()
    if _status_cache and now < _status_expires_at:
        return _status_cache
    status = await gemma_service.check_ollama_status()
    _status_cache = status
    _status_expires_at = now + (30 if status["is_connected"] else 5)
    return status


def _get_offline_message() -> dict:
    return {
        "text": (
            "⚠️ **Gemma is currently offline.**\n\n"
            "StepWise relies entirely on local AI models for privacy and power. "
            "Please ensure that **Ollama** is running on your machine and a Gemma model is downloaded."
        ),
        "misconception_type": "NONE",
        "suggested_nudge": "Start Ollama to continue.",
        "is_correct": False,
        "is_final_answer_reached": False,
        "source": "offline_message"
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/api/status")
async def status_endpoint():
    """Health check — returns backend status and Gemma/Ollama connection info."""
    ollama = await get_status()
    return {
        "backend": "ok",
        "backend_version": "1.0.0",
        "ollama_connected": ollama["is_connected"],
        "model_name": ollama["model_name"],
        "available_models": ollama.get("all_models", []),
        "mode": "gemma_live" if ollama["is_connected"] else "offline",
    }


@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    """
    Non-streaming endpoint.
    Tries Gemma first; returns an offline message if Ollama is disconnected.
    """
    student_input = req.student_response.strip()
    if not student_input:
        raise HTTPException(status_code=400, detail="student_response cannot be empty")

    history_dicts = [m.model_dump() for m in req.history]

    # ── Try Gemini Backend Directly ──────────────────────────────────────────
    try:
        result = await gemma_service.generate_socratic_response(
            problem=req.problem_statement,
            student_input=student_input,
            history=history_dicts,
            model_name="gemma-4-turbo",
        )
        return result
    except Exception as e:
        print(f"⚠️  Backend call failed: {e}")
        return {
            "text": f"Backend Error: {str(e)}",
            "misconception_type": "NONE",
            "suggested_nudge": "Error occurred.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "source": "error"
        }


@app.post("/api/chat/stream")
async def chat_stream_endpoint(req: ChatRequest):
    """
    Streaming SSE endpoint.
    Streams Gemma tokens word-by-word. Returns an offline message if disconnected.
    """
    student_input = req.student_response.strip()
    if not student_input:
        raise HTTPException(status_code=400, detail="student_response cannot be empty")

    history_dicts = [m.model_dump() for m in req.history]
    # ── Stream Directly ─────────────────────────────────────────────────
    async def gemma_stream():
        try:
            async for chunk in gemma_service.stream_socratic_response(
                problem=req.problem_statement,
                student_input=student_input,
                history=history_dicts,
                model_name="gemma-4-turbo",
            ):
                yield chunk
        except Exception as e:
            print(f"⚠️  Streaming failed: {e}")
            err_res = {
                "text": f"Backend Streaming Error: {str(e)}",
                "misconception_type": "NONE",
                "suggested_nudge": "Error occurred.",
                "is_correct": False,
                "is_final_answer_reached": False,
                "done": True,
                "source": "error"
            }
            yield f"data: {json.dumps(err_res)}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(gemma_stream(), media_type="text/event-stream")
