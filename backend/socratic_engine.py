"""
socratic_engine.py
──────────────────
Local rule-based Socratic engine — runs with zero dependencies on Gemma/Ollama.
Used as a fallback when Ollama is offline.
"""

import re
from typing import Optional


def classify_question(problem: str) -> dict:
    """
    Classify the student's problem into a known type and return
    the appropriate first Socratic response + metadata.
    Returns None if the question is unclassified.
    """
    q = problem.lower()

    # ── PARALLEL / SERIES RESISTANCE ────────────────────────────────────────
    if re.search(r'parallel|series|equivalent resistance|eq.*resist', q):
        is_parallel = 'parallel' in q
        is_series = 'series' in q
        if is_parallel:
            hint = (
                "**Clue**: For resistors in **parallel**, use: "
                "$\\frac{1}{R_{eq}} = \\frac{1}{R_1} + \\frac{1}{R_2} + ...$\n\n"
                "Substitute your resistor values into this formula. What do you get?"
            )
            nudge = "1/R_eq = 1/R₁ + 1/R₂ — substitute and simplify."
        elif is_series:
            hint = (
                "**Clue**: For resistors in **series**, simply add them: "
                "$R_{eq} = R_1 + R_2 + ...$\n\nAdd your resistor values. What is the total?"
            )
            nudge = "R_eq = R₁ + R₂ — add all values."
        else:
            hint = "First identify: are the resistors in **series** or **parallel**? Look at how they are connected."
            nudge = "Determine series vs parallel connection first."
        return {
            "text": f"✅ **Resistance problem — let me guide you!**\n\n🎯 **Step 1**: {hint}",
            "misconception_type": "NONE",
            "suggested_nudge": nudge,
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "resistance"
        }

    # ── OHM'S LAW ───────────────────────────────────────────────────────────
    if re.search(r"ohm|v\s*=\s*ir|find.*voltage|find.*current|find.*resistance", q) \
            and not re.search(r'circuit|nodal|mesh', q):
        return {
            "text": (
                "✅ **Ohm's Law problem!**\n\n"
                "🎯 **Step 1**: Ohm's Law is $V = I \\times R$.\n\n"
                "From your problem, identify which **two values** are given and which is **unknown**. "
                "Write the formula rearranged for the unknown. What do you write?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Rearrange V = IR for the unknown.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "ohms_law"
        }

    # ── KINEMATICS / SUVAT ───────────────────────────────────────────────────
    if re.search(r'velocity|displacement|acceleration|suvat|kinematic|projectile|distance.*time', q):
        return {
            "text": (
                "✅ **Kinematics problem — let's work through it!**\n\n"
                "🎯 **Step 1**: List all known values (u, v, a, s, t) from the problem "
                "and identify the **unknown**.\n\n"
                "💡 *SUVAT equations*:\n"
                "- $v = u + at$\n"
                "- $s = ut + \\frac{1}{2}at^2$\n"
                "- $v^2 = u^2 + 2as$\n\n"
                "Which equation uses only your known values + the unknown?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "List known SUVAT values, then pick the matching equation.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "kinematics"
        }

    # ── LINEAR EQUATIONS ─────────────────────────────────────────────────────
    if re.search(r'solve|find x|linear equation|\dx\b', q) \
            and not re.search(r'circuit|mesh|nodal|parallel|series', q):
        return {
            "text": (
                "✅ **Great — let's solve this step by step!**\n\n"
                "🎯 **Step 1**: Start by isolating the variable. "
                "Look at your equation and identify what operations are applied to `x`.\n\n"
                "💡 *Clue*: What is the **inverse operation** of the last thing done to `x`?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Apply the inverse operation to isolate x.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "linear_algebra"
        }

    # ── QUADRATIC EQUATIONS ───────────────────────────────────────────────────
    if re.search(r'quadratic|x\^2|x²|ax\^2|discriminant', q):
        return {
            "text": (
                "✅ **Quadratic equation! Let's pick the best approach.**\n\n"
                "There are a few methods to solve a quadratic:\n"
                "- **Factoring** (fastest when integer factors exist)\n"
                "- **Quadratic formula**: $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$\n"
                "- **Completing the square**\n\n"
                "Which method would you like to use?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Choose: factoring, quadratic formula, or completing the square.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "quadratic"
        }

    # ── CIRCUIT ANALYSIS (Nodal / Mesh) ──────────────────────────────────────
    if re.search(r'circuit|nodal|mesh|kcl|kvl|node voltage|loop current|v1.*v2|i1.*i2', q):
        return {
            "text": (
                "✅ **Circuit analysis problem — great!**\n\n"
                "For this type of problem there are two popular methods:\n\n"
                "- **Option A — Nodal Analysis**: Apply KCL at each node to write voltage equations\n"
                "- **Option B — Mesh / Loop Analysis**: Apply KVL around each loop to write current equations\n\n"
                "Which would you like to use?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Choose Option A (Nodal/KCL) or Option B (Mesh/KVL).",
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "circuit"
        }

    # ── SYSTEMS OF EQUATIONS ─────────────────────────────────────────────────
    if re.search(r'system.*equation|simultaneous|two equation|elimination|substitution method', q):
        return {
            "text": (
                "✅ **System of equations — two approaches available:**\n\n"
                "- **Substitution**: Solve one equation for a variable, substitute into the other\n"
                "- **Elimination**: Add or subtract equations to cancel a variable\n\n"
                "Which method would you like to try?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Choose substitution or elimination.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "systems"
        }

    # ── POWER / ENERGY ───────────────────────────────────────────────────────
    if re.search(r'power|energy|watt|p\s*=\s*iv', q):
        return {
            "text": (
                "✅ **Power/Energy question!**\n\n"
                "🎯 **Step 1**: Identify the given values. Choose the matching power formula:\n"
                "- $P = IV$\n"
                "- $P = I^2 R$\n"
                "- $P = \\\\frac{V^2}{R}$\n\n"
                "Which formula fits your known values? Write it with numbers substituted in."
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Choose the power formula matching your known values.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "power"
        }

    # ── UNCLASSIFIED (general guided step) ───────────────────────────────────
    if len(problem.strip()) > 15:
        return {
            "text": (
                "✅ **Understood! Let me guide you step by step.**\n\n"
                "🎯 **Step 1**: Start by identifying:\n"
                "1. What is **given** in the problem?\n"
                "2. What is **unknown** (what you need to find)?\n"
                "3. What **formula or law** connects the given to the unknown?\n\n"
                "Write those three things — what do you identify?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "List: given, unknown, and the connecting formula.",
            "is_correct": False,
            "is_final_answer_reached": False,
            "question_type": "general"
        }

    return None


def handle_mid_conversation(
    student_input: str,
    history: list,
    problem: str
) -> dict:
    """
    Handle student responses after the first message.
    Tracks which steps are done from student history and advances correctly.
    """
    inp = student_input.lower().strip()

    # ── STRUGGLE ─────────────────────────────────────────────────────────────
    struggle_phrases = ["don't know", "dont know", "idk", "stuck", "help", "no idea", "confused", "i cant"]
    if any(p in inp for p in struggle_phrases):
        student_msgs = [m["text"].lower() for m in history if m.get("sender") == "student"]
        has_method = any(k in " ".join(student_msgs) for k in ["nodal", "mesh", "option", "formula", "direct"])
        if not has_method:
            return {
                "text": (
                    "No worries — let's break it down! 😊\n\n"
                    "🔍 **Clue**: Every problem has a method. For circuits use Nodal/Mesh, "
                    "for algebra use substitution, for kinematics use SUVAT.\n\n"
                    "What kind of problem is this? Try identifying the subject first."
                ),
                "misconception_type": "NONE",
                "suggested_nudge": "Identify the subject/type of problem first.",
                "is_correct": False,
                "is_final_answer_reached": False,
            }
        return {
            "text": (
                "You're closer than you think! 🎯\n\n"
                "💡 **Clue**: You've chosen your method. Now apply the core formula for that method "
                "to the first unknown in your problem. What is the first equation you can write?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Write the first equation using your chosen method.",
            "is_correct": False,
            "is_final_answer_reached": False,
        }

    # ── ASKING FOR DIRECT ANSWER ──────────────────────────────────────────────
    answer_requests = ["tell me the answer", "give me the answer", "just answer", "what is the answer", "give up", "reveal answer"]
    if any(p in inp for p in answer_requests):
        return {
            "text": (
                "I believe in you — you can work this out! 🚀\n\n"
                "⚡ **Quick Clue**: What formula or law applies to this problem? "
                "Write it first, then substitute your values."
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Identify the formula first, then substitute.",
            "is_correct": False,
            "is_final_answer_reached": False,
        }

    # ── FINAL ANSWER DETECTED ─────────────────────────────────────────────────
    final_patterns = [r'\bv1\s*=', r'\bv2\s*=', r'\bi1\s*=', r'\bx\s*=\s*\d', r'\d+\s*(v|a|ω|ohm|m/s)\b']
    if any(re.search(p, inp) for p in final_patterns):
        return {
            "text": (
                "🏆 **CONGRATULATIONS — you solved it yourself!** 🎉\n\n"
                "You applied the correct formula, derived your expressions, and reached the final answer "
                "through your own reasoning. That is genuine understanding! 🌟\n\n"
                "What would you like to tackle next?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "",
            "is_correct": True,
            "is_final_answer_reached": True,
        }

    # ── METHOD SELECTION ──────────────────────────────────────────────────────
    method_keywords = ["nodal", "mesh", "option a", "option b", "option 1", "option 2", "option 3",
                       "loop", "kvl", "kcl", "direct", "formula", "factoring", "substitution", "elimination"]
    if any(k in inp for k in method_keywords) or re.match(r'^option\s*[1-3abc]$', inp):
        chosen = "Mesh / Loop Analysis (KVL)" if any(k in inp for k in ["mesh", "option b", "option 2", "loop", "kvl"]) \
            else "Nodal Analysis (KCL)" if any(k in inp for k in ["nodal", "option a", "option 1"]) \
            else inp.title()
        return {
            "text": (
                f"✅ **{chosen} — excellent choice!**\n\n"
                "🎯 **Step 1 Unlocked**: Using your chosen method, write the first equation "
                "for the first unknown in your problem.\n\n"
                "💡 **Clue**: What formula or law does your chosen method use? "
                "Write it out with the values from your problem."
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Write the first equation using your chosen method.",
            "is_correct": True,
            "is_final_answer_reached": False,
        }

    # ── EXPRESSION / FORMULA INPUT ────────────────────────────────────────────
    if re.search(r'[=\/\+\-\*]', inp) and len(inp) > 3:
        return {
            "text": (
                f"🔥 **Good expression: `{student_input}`!**\n\n"
                "🎯 **Next Step**: Now write the expression or equation for the **next unknown** "
                "in your problem, using the same method. What do you get?"
            ),
            "misconception_type": "NONE",
            "suggested_nudge": "Write the expression for the next unknown.",
            "is_correct": True,
            "is_final_answer_reached": False,
        }

    # ── GENERIC FALLBACK ──────────────────────────────────────────────────────
    return {
        "text": (
            "⚡ **Good thinking!** What method would you like to use for this problem?\n\n"
            "Tell me your preferred approach, and I'll guide you step by step from there."
        ),
        "misconception_type": "NONE",
        "suggested_nudge": "State your preferred method to begin.",
        "is_correct": False,
        "is_final_answer_reached": False,
    }


def is_nonsense(text: str) -> bool:
    """Check if input is too short / random to be a real question."""
    t = text.strip()
    return (
        len(t) < 5 and
        bool(re.match(r'^[a-z]{1,4}$', t, re.I)) and
        t.lower() not in ["yes", "no", "ok", "hi", "hey"]
    )


def is_contradiction(text: str) -> bool:
    """Check for mathematically impossible problem statements."""
    flags = ['0=5', '1=2', '-5 ohm', 'negative resistance', '5v parallel 12v']
    return any(f in text.lower() for f in flags)
