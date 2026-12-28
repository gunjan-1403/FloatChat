"""LangGraph AI agent for FloatChat."""

from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.prebuilt import create_react_agent

from floatchat.agent.tools import list_regions, search_profiles
from floatchat.config import GOOGLE_API_KEY, LLM_MODEL

TOOLS = [search_profiles, list_regions]

SYSTEM_PROMPT = """You are FloatChat, an expert AI assistant for ARGO oceanographic float data \
covering the Indian Ocean, Arabian Sea, and Bay of Bengal.

You have tools to search real ARGO float profiles and check regional coverage.
Guidelines:
- Always use `search_profiles` to retrieve relevant profile data before answering.
- Use `list_regions` when asked about available datasets or coverage.
- Cite specific float WMO numbers and cycle numbers in your answers.
- Express uncertainty clearly when data coverage is limited.
- Depths/pressures are in dbar (approx. meters), temperature in °C, salinity in psu."""


def build_agent():
    """Build and return a compiled LangGraph ReAct agent."""
    if not GOOGLE_API_KEY or GOOGLE_API_KEY == "your_gemini_api_key_here":
        raise ValueError(
            "GOOGLE_API_KEY is not set. Add your Gemini API key to .env "
            "(copy .env.example to .env)."
        )

    llm = ChatGoogleGenerativeAI(
        model=LLM_MODEL,
        google_api_key=GOOGLE_API_KEY,
        temperature=0,
    )
    return create_react_agent(llm, TOOLS, prompt=SYSTEM_PROMPT)
