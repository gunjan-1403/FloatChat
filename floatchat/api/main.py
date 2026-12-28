"""Minimal FastAPI service exposing the FloatChat agent."""

from functools import lru_cache
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.messages import HumanMessage
from pydantic import BaseModel

from floatchat.agent.agent import build_agent

app = FastAPI(title="FloatChat Agent API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    region: str | None = None


class ChatResponse(BaseModel):
    answer: str


@lru_cache(maxsize=1)
def _get_agent():
    return build_agent()


def _extract_text(content: object) -> str:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = []
        for item in content:
            if isinstance(item, dict) and "text" in item:
                parts.append(str(item["text"]))
            else:
                parts.append(str(item))
        return "\n".join(parts)
    return str(content)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    try:
        agent = _get_agent()
    except ValueError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    prompt = req.message
    if req.region and req.region != "all":
        prompt = f"[Focus region: {req.region}] {req.message}"

    try:
        result = agent.invoke({"messages": [HumanMessage(content=prompt)]})
        answer = _extract_text(result["messages"][-1].content)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"{type(exc).__name__}: {exc}",
        ) from exc

    return ChatResponse(answer=answer)
