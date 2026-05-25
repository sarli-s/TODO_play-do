import os
import re
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

PROMPT = """You are a task difficulty evaluator for a gamified to-do app.
Given a task title, respond with ONLY a single integer between 1 and 50 representing XP reward.
Scale:
- 1-10: trivial (e.g. "drink water", "check email")
- 11-20: easy (e.g. "reply to a message", "read an article")
- 21-35: medium (e.g. "write a report", "fix a bug", "go to the gym")
- 36-50: hard/important (e.g. "finish project", "prepare for exam")
Respond with ONLY the number."""

HARD_KEYWORDS   = ['project', 'exam', 'presentation', 'deadline', 'interview', 'deploy', 'finish', 'complete', 'submit']
MEDIUM_KEYWORDS = ['write', 'fix', 'gym', 'study', 'learn', 'prepare', 'meeting', 'report', 'call', 'clean']
EASY_KEYWORDS   = ['read', 'reply', 'check', 'review', 'watch', 'listen', 'buy']

def local_score(title: str) -> int:
    t = title.lower()
    if any(k in t for k in HARD_KEYWORDS):   return 40
    if any(k in t for k in MEDIUM_KEYWORDS): return 25
    if any(k in t for k in EASY_KEYWORDS):   return 15
    return 10

def score_task(title: str) -> int:
    try:
        print(f"[AI scorer] Scoring task: '{title}'")
        response = client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=f"{PROMPT}\n\nTask: {title}"
        )
        raw = response.text.strip()
        print(f"[AI scorer] Raw response: '{raw}'")
        match = re.search(r'\d+', raw)
        if not match:
            print(f"[AI scorer] No number found, using local score")
            return local_score(title)
        score = int(match.group())
        print(f"[AI scorer] Final score: {score}")
        return max(1, min(50, score))
    except Exception as e:
        print(f"[AI scorer fallback] {type(e).__name__}: {e}")
        return local_score(title)
