# FloatChat — Oceanographic ARGO Telemetry & AI Research Workspace

FloatChat is a full-stack conversational AI and telemetry exploration platform for **ARGO autonomous ocean profiling floats** across the **Indian Ocean**, **Arabian Sea**, and **Bay of Bengal**. It pairs a **LangGraph ReAct agent** over **700 real ARGO CTD profiles** with a three-pane **Next.js** oceanographic console.

---

## Architecture

```text
Next.js 16 Workspace (TypeScript + Tailwind CSS)
 ├── /api/argo-data  ──► Reads processed regional ARGO JSON summaries (offline-ready)
 ├── /api/health     ──► Polls Python Agent API availability
 └── /api/chat       ──► Proxies queries + basin context to FastAPI (:8000)
                              │
                              ▼
                  FastAPI Backend (floatchat/)
                              │
                              ▼
            LangGraph ReAct Agent (Gemini 2.0 Flash)
               ├── search_profiles (region-filtered semantic search)
               └── list_regions    (corpus coverage & counts)
                              │
                              ▼
          ChromaDB + SentenceTransformers (all-MiniLM-L6-v2)
          704 processed ARGO profile & regional Markdown docs
```

## Key Features

- **Agentic RAG Backend (`floatchat/`)**: LangGraph tool-calling agent powered by Gemini 2.0 Flash and ChromaDB (`all-MiniLM-L6-v2` embeddings) with basin-scoped metadata filtering (`indian_ocean`, `arabian_sea`, `bay_of_bengal`).
- **3-Pane Telemetry Console (`frontend/`)**:
  - **Basin Explorer**: Filter 700 real ARGO profiles by ocean basin, WMO float ID, filename, or institution.
  - **Conversational AI Workspace**: Domain-tuned assistant with WMO badge highlighting, regional context pills, and one-click *"Analyze WMO with FloatChat"* float inspection.
  - **Spatial Basin Map & CTD Inspector**: Interactive SVG coordinate map (`30°E–110°E`, `45°S–30°N`) and depth (`dbar`), temperature (`°C`), and salinity (`psu`) range telemetry bars.
- **Offline-Resilient UI**: The explorer, basin map, and CTD profile inspector load directly from processed dataset summaries and remain interactive even when the LLM server is offline.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| **Backend API** | FastAPI, Uvicorn, Pydantic |
| **AI / RAG** | LangGraph, LangChain, Gemini 2.0 Flash (`langchain-google-genai`), ChromaDB, `sentence-transformers` |
| **Data Processing** | Python, `netCDF4`, `xarray`, ARGO GDAC NetCDF profiles |

---

## Project Structure

```text
FloatChat/
├── floatchat/                 # Python package: RAG ingestion, LangGraph agent & FastAPI server
│   ├── agent/
│   │   ├── agent.py           # LangGraph ReAct agent & system prompt
│   │   └── tools.py           # ChromaDB search_profiles & list_regions tools
│   ├── api/
│   │   └── main.py            # FastAPI /health and /chat endpoints
│   ├── ingestion/
│   │   └── ingest.py          # Markdown -> ChromaDB ingestion with WMO/cycle extraction
│   └── config.py              # Environment & path configuration
├── frontend/                  # Next.js 16 3-zone telemetry & chat UI
│   ├── app/                   # App Router pages & /api/* proxy routes
│   ├── components/            # BasinMap, FloatExplorer, ChatWorkspace, ProfileInspector
│   └── lib/types.ts           # Shared TypeScript interfaces
├── real_argo_data/            # 700 ARGO profiles (NetCDF, JSON summaries, RAG Markdown docs)
├── run_ingest.py              # One-shot ChromaDB ingestion entrypoint
├── run_agent.py               # Interactive CLI chat entrypoint
├── UI_GUIDE.md                # Abyssal Telemetry design system & layout spec
└── pyproject.toml             # Python package dependencies
```

---

## Quickstart

### Prerequisites
- **Python 3.11+**
- **Node.js 20+** and `npm`
- A **Google Gemini API key** ([Google AI Studio](https://aistudio.google.com/))

### 1. Set Up the Python Backend

```bash
# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate        # macOS / Linux
.venv\Scripts\activate           # Windows

# Install the floatchat package
pip install -e .
```

Create a `.env` file in the repository root:

```env
GOOGLE_API_KEY=your_gemini_api_key_here
```

### 2. Build the ChromaDB Vector Store

Ingest the 704 processed ARGO Markdown documents into `chroma_db/`:

```bash
python run_ingest.py
```

### 3. Start the FastAPI Agent Server

```bash
uvicorn floatchat.api.main:app --reload --port 8000
```

*(Optional)* You can also test the agent directly in the terminal without the web UI:
```bash
python run_agent.py
```

### 4. Start the Next.js Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser. The header status pill will turn green (**Agent Online**) once connected to FastAPI on port `8000`.

---

## Dataset Coverage

Processed from real **ARGO Global Data Assembly Centre (GDAC)** NetCDF float profiles:
- **Regions**: Indian Ocean, Arabian Sea, Bay of Bengal (`700` downloaded profiles + regional summaries)
- **Measured Parameters**: Pressure / Depth (`dbar`), Temperature (`°C`), Salinity (`psu`), float WMO identifiers, cycle numbers, coordinates, and timestamps.