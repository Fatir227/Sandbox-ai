import os

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
import subprocess
import tempfile
import shutil
from pathlib import Path

app = FastAPI()

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeExecutionRequest(BaseModel):
    code: str
    language: str
    input_data: Optional[str] = None
    error_description: Optional[str] = None

class AIChatRequest(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None

# Language configurations
LANGUAGE_CONFIGS = {
    'python': {
        'extension': 'py',
        'command': ['python', '{file}'],
    },
    'javascript': {
        'extension': 'js',
        'command': ['node', '{file}'],
    },
    # Add more languages as needed
}

MAX_EXECUTION_TIME = 20  # seconds
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "deepseek-r1:1.5b")
SYSTEM_PROMPT = (
    "You are a meticulous AI pair programmer that iteratively improves user-submitted code. "
    "Use the provided console logs and error descriptions to suggest actionable fixes. "
    "Always include a single corrected code block in triple backticks that the user can paste back into the editor, followed by concise, step-by-step guidance."
)


def format_context(context: Optional[Dict[str, Any]]) -> str:
    if not context:
        return "No additional execution context was provided."

    parts = []
    language = context.get("language")
    if language:
        parts.append(f"Language: {language}")

    error_description = context.get("errorDescription") or context.get("error_description")
    if error_description:
        parts.append(f"User-described issue: {error_description}")

    code = context.get("code")
    if code:
        trimmed = code if len(code) <= 2000 else code[:2000] + "\n..."
        parts.append("Current code:\n" + trimmed)

    latest_result = context.get("latestResult")
    if latest_result:
        parts.append(
            "Latest execution result:\n"
            f"Success: {latest_result.get('success')}\n"
            f"Output: {latest_result.get('output', '').strip()}\n"
            f"Error: {latest_result.get('error', '').strip()}"
        )

    return "\n\n".join(parts) or "Context payload was empty."

@app.post("/api/execute")
async def execute_code(request: CodeExecutionRequest):
    try:
        if request.language not in LANGUAGE_CONFIGS:
            raise HTTPException(status_code=400, detail=f"Unsupported language: {request.language}")
        
        config = LANGUAGE_CONFIGS[request.language]
        
        temp_dir = Path(tempfile.mkdtemp(prefix="code_exec_"))
        code_file = temp_dir / f"code.{config['extension']}"

        try:
            code_file.write_text(request.code, encoding='utf-8')

            command = [arg.format(file=str(code_file), dir=str(temp_dir)) for arg in config['command']]

            process = subprocess.run(
                command,
                input=request.input_data or None,
                capture_output=True,
                text=True,
                timeout=MAX_EXECUTION_TIME,
                cwd=temp_dir,
            )

            success = process.returncode == 0
            output = process.stdout
            error = process.stderr if not success else ""

            return {
                "success": success,
                "output": output,
                "error": error,
            }
        except subprocess.TimeoutExpired as exc:
            return {
                "success": False,
                "output": exc.stdout or "",
                "error": f"Execution timed out after {MAX_EXECUTION_TIME} seconds."
            }
        except FileNotFoundError:
            raise HTTPException(status_code=500, detail="Required runtime is not installed on the server.")
        finally:
            shutil.rmtree(temp_dir, ignore_errors=True)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat_with_ai(request: AIChatRequest):
    try:
        user_prompt = request.message.strip()
        context_block = format_context(request.context)

        payload = {
            "model": OLLAMA_MODEL,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": f"Request:\n{user_prompt}\n\nContext:\n{context_block}",
                },
            ],
            "stream": False,
        }

        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(f"{OLLAMA_BASE_URL}/api/chat", json=payload)
            response.raise_for_status()
            data = response.json()

        message = (
            data.get("message", {}).get("content")
            or data.get("response")
            or data.get("content")
        )

        if not message:
            raise HTTPException(status_code=502, detail="Received empty response from Ollama model.")

        return {"response": message}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
