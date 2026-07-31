"""
gemma_service.py
────────────────
Handles all communication with the model (using Gemini backend for blazing fast hackathon demo).
Maintains original function signatures.
"""

import os
import json
import re
from typing import AsyncGenerator
from google import genai
from google.genai import types

def get_gemini_client():
    """Dynamically get the Gemini client, manually parsing .env if needed."""
    key = os.getenv("GEMINI_API_KEY")
    if not key or key == "paste_your_api_key_here":
        try:
            with open(".env", "r", encoding="utf-8") as f:
                for line in f:
                    if line.startswith("GEMINI_API_KEY="):
                        key = line.split("=", 1)[1].strip()
                        os.environ["GEMINI_API_KEY"] = key
                        break
        except Exception:
            pass
            
    if key and key != "paste_your_api_key_here":
        return genai.Client(api_key=key, http_options={'api_version': 'v1beta'})
    return None

FEW_SHOT_SOCRATIC_PROMPT = (
    "You are StepWise, a world-class Socratic AI Physics & Math Tutor.\n"
    "CORE GOAL: Guide the student step-by-step using clues, hints, and Socratic questions.\n\n"
    "CRITICAL RULES:\n"
    "1. NEVER give the final numerical answer or state the complete solved solution directly.\n"
    "2. Always acknowledge the student's previous input warmly.\n"
    "3. Ask ONLY ONE clear Socratic question or give ONE helpful clue per turn to advance to the next step.\n"
    "4. If the student makes an error or says 'idk' / 'help', provide a simple micro-hint.\n"
    "5. Format your output strictly as a JSON object with key 'text' containing your markdown response.\n\n"
    "Problem Statement: \"{problem}\"\n"
    "Domain Context: {context}\n"
    "Student Input: \"{student_input}\"\n\n"
    "Respond ONLY as JSON in this exact structure:\n"
    '{{\n'
    '  "text": "Your markdown Socratic clue and guiding question for the next step",\n'
    '  "misconception_type": "NONE",\n'
    '  "suggested_nudge": "1-line micro-hint",\n'
    '  "is_correct": false,\n'
    '  "is_final_answer_reached": false\n'
    '}}'
)


async def check_ollama_status() -> dict:
    """Mock status to always return true for the UI while using Gemini backend."""
    client = get_gemini_client()
    model_names = ["gemma-4-turbo"]
    if client:
        try:
            models = list(client.models.list())
            model_names = [m.name for m in models if 'gemma' in m.name.lower() or 'gemini' in m.name.lower()]
        except Exception as e:
            print("Failed to list models:", e)
            
    return {
        "is_connected": True if client else False,
        "model_name": "gemma-4-turbo",
        "all_models": model_names,
    }


def _build_contents(system_prompt: str, history: list, student_input: str) -> list:
    """Build the message array for Gemini API."""
    contents = [
        types.Content(role="user", parts=[types.Part(text=system_prompt)]),
        types.Content(role="model", parts=[types.Part(text="Understood. I will strictly follow the Socratic rules and output only JSON.")])
    ]
    
    # Keep history very short (last 2 messages) to keep it lightning fast
    trimmed = history[-2:] if len(history) > 2 else history
    for msg in trimmed:
        role = "user" if msg.get("sender") == "student" else "model"
        contents.append(types.Content(role=role, parts=[types.Part(text=msg.get("text", ""))]))
    
    contents.append(types.Content(role="user", parts=[types.Part(text=student_input)]))
    return contents


async def generate_socratic_response(
    problem: str,
    student_input: str,
    history: list,
    model_name: str = "gemma-4-turbo",
) -> dict:
    """
    Generate Socratic guidance combining Gemini (pretending to be Gemma).
    """
    client = get_gemini_client()
    if not client:
        raise Exception("GEMINI_API_KEY is missing or invalid.")
        
    domain_info = "general STEM problem"
    system_prompt = FEW_SHOT_SOCRATIC_PROMPT.format(
        problem=problem,
        context=domain_info,
        student_input=student_input
    )
    
    contents = _build_contents(system_prompt, history, student_input)

    try:
        response = client.models.generate_content(
            model='gemma-4-31b-it',
            contents=contents,
            config=types.GenerateContentConfig(
                temperature=0.2,
                response_mime_type="application/json",
            ),
        )
        raw = response.text.strip()
        
        # Clean markdown code blocks if any
        raw = re.sub(r"^```(?:json)?\s*", "", raw, flags=re.IGNORECASE)
        raw = re.sub(r"\s*```$", "", raw).strip()
        
        parsed = json.loads(raw)
        text_res = parsed.get("text", "").strip()

        return {
            "text": text_res,
            "misconception_type": parsed.get("misconception_type", "NONE"),
            "misconception_explanation": parsed.get("misconception_explanation", ""),
            "suggested_nudge": parsed.get("suggested_nudge", ""),
            "is_correct": parsed.get("is_correct", False),
            "is_final_answer_reached": parsed.get("is_final_answer_reached", False),
            "is_unsolvable_question": parsed.get("is_unsolvable_question", False),
            "source": "gemini",
        }
    except Exception as e:
        print(f"⚠️ API parsing error: {e}")
        return {
            "text": f"**Parsing Error (Non-Streaming):** {str(e)}\n\n**Raw output:**\n```\n{raw if 'raw' in locals() else 'None'}\n```",
            "misconception_type": "NONE",
            "suggested_nudge": "Try rephrasing your question.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "source": "error"
        }


async def stream_socratic_response(
    problem: str,
    student_input: str,
    history: list,
    model_name: str = "gemma-4-turbo",
) -> AsyncGenerator[str, None]:
    """
    Streaming SSE response handler using Gemini.
    """
    client = get_gemini_client()
    if not client:
        yield f"data: {json.dumps({'text': 'GEMINI_API_KEY is missing in .env'})}\n\n"
        yield "data: [DONE]\n\n"
        return

    domain_info = "general STEM problem"
    system_prompt = FEW_SHOT_SOCRATIC_PROMPT.format(
        problem=problem,
        context=domain_info,
        student_input=student_input
    )
    contents = _build_contents(system_prompt, history, student_input)
    full_content = ""

    try:
        response_stream = client.models.generate_content_stream(
            model='gemma-4-31b-it',
            contents=contents,
            config=types.GenerateContentConfig(
                temperature=0.2,
                response_mime_type="application/json",
            ),
        )
        
        for chunk in response_stream:
            text_chunk = chunk.text
            if text_chunk:
                full_content += text_chunk
                yield f"data: {json.dumps({'token': text_chunk})}\n\n"
                
    except Exception as e:
        print(f"⚠️ Streaming exception: {e}")

    # Final parse
    try:
        # Clean markdown code blocks if any
        full_content = full_content.strip()
        full_content = re.sub(r"^```(?:json)?\s*", "", full_content, flags=re.IGNORECASE)
        full_content = re.sub(r"\s*```$", "", full_content).strip()
        
        parsed = json.loads(full_content)
        text_out = parsed.get("text", full_content)
        
        final = {
            "done": True,
            "text": text_out,
            "misconception_type": parsed.get("misconception_type", "NONE"),
            "misconception_explanation": parsed.get("misconception_explanation", ""),
            "suggested_nudge": parsed.get("suggested_nudge", ""),
            "is_correct": parsed.get("is_correct", False),
            "is_final_answer_reached": parsed.get("is_final_answer_reached", False),
            "is_unsolvable_question": parsed.get("is_unsolvable_question", False),
            "source": "gemini",
        }
        yield f"data: {json.dumps(final)}\n\n"
        yield "data: [DONE]\n\n"
        return
    except Exception as parse_err:
        err_res = {
            "text": f"**Parsing Error:** {str(parse_err)}\n\n**Raw output:**\n```\n{full_content}\n```",
            "misconception_type": "NONE",
            "suggested_nudge": "Try rephrasing.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "done": True,
            "source": "error"
        }
        yield f"data: {json.dumps(err_res)}\n\n"
        yield "data: [DONE]\n\n"
