# FloatChat

FloatChat provides tools for collecting and working with ARGO float data, building retrieval-augmented generation (RAG) datasets, and exploring processed profiles via an interactive ocean dashboard.

- Data collection and preprocessing: Jupyter notebook (RealArgoDataCollector).
- RAG pipeline and conversational agent: rag_01.py (Ollama + Chroma + BM25 via LangChain).
- Interactive visualizations: app_dash_f.py (Streamlit + Plotly + Pydeck).

## Features

- Download and process ARGO profile files into RAG-optimized markdown documents.
- Build a Chroma vector store and an ensemble retriever (semantic + BM25).
- Conversational QA over processed ARGO documentation using a local Ollama LLM.
- Streamlit dashboard with T-S diagrams, heatmaps, interactive maps and anomaly detection.

## Stack

- Language: Python (3.9+ recommended), Jupyter Notebook
- Frameworks / runtimes: Streamlit (dashboard), LangChain (RAG pipeline), Ollama (local LLM host)
- Notable libraries: pandas, numpy, plotly, pydeck, scipy, netCDF4, requests, tqdm, chardet, chromadb / Chroma

## Repository layout

- app_dash_f.py — Streamlit app for interactive dashboard and exploration.
- rag_01.py — ArgoRAGConversational class and CLI for creating/using the RAG system.
- Untitled.ipynb — Notebook implementing RealArgoDataCollector (index download, profile processing, RAG doc creation).
- real_argo_data/ — expected data directory (downloaded profiles, processed docs, vector stores, logs).
- .gitignore

How it fits together:
- The notebook downloads ARGO indices and profile netCDF files, creates processed JSON/markdown documents for each region, and writes them to real_argo_data/documentation/processed.
- rag_01.py reads those processed markdown docs, chunks text, creates or loads a Chroma vector store, configures an ensemble retriever (semantic + BM25) and sets up a conversational retrieval chain with LangChain and Ollama.
- app_dash_f.py visualizes the processed data and summaries (uses Plotly for charts and Pydeck for maps).

## Quickstart

1. Create a virtual environment and install basic dependencies:
```bash
python -m venv .venv
source .venv/bin/activate      # macOS / Linux
.venv\Scripts\activate         # Windows

pip install --upgrade pip
pip install streamlit pandas numpy plotly pydeck scipy chardet requests tqdm netCDF4 langchain langchain-community chromadb
```

2. Start Ollama (or configure your LLM host)
- rag_01.py defaults to Ollama at `http://localhost:11434`.
- Ensure the models referenced in rag_01.py are available (e.g., LLM and embedding model names).

3. Run the notebook to collect and preprocess ARGO data
- Open and run `Untitled.ipynb` (or extract its logic into a script) to create `real_argo_data/` with processed documents:
```bash
jupyter notebook Untitled.ipynb
```

4. Build / run the RAG pipeline
- The script will load an existing Chroma store from `real_argo_data/vector_stores` or build one from processed docs.
```bash
python rag_01.py
```
- Programmatic usage:
```python
from rag_01 import ArgoRAGConversational

rag = ArgoRAGConversational(data_dir="real_argo_data", ollama_url="http://localhost:11434")
if rag.run():
    print(rag.query("What is the typical temperature range in the Bay of Bengal?")["answer"])
```

5. Run the Streamlit dashboard
```bash
streamlit run app_dash_f.py
```
Open the printed URL (usually http://localhost:8501).

## Configuration

- OLLAMA_URL: default `http://localhost:11434` (change when instantiating ArgoRAGConversational).
- llm_model / embed_model: set to models available in your Ollama instance (defaults in `rag_01.py`).
- DATA_DIR: default `real_argo_data` (pass a different path to ArgoRAGConversational if needed).
- MAPBOX_API_KEY (optional): for better pydeck basemap tiles, set `MAPBOX_API_KEY` in the environment.

## Expected data structure (under real_argo_data/)
- indices/ — downloaded index files
- profiles/netcdf/ — downloaded netCDF files
- profiles/processed/ — JSON summaries of profiles
- documentation/processed/ — RAG-ready markdown (region summaries and per-profile docs)
- vector_stores/ — Chroma persistence directory
- logs/ — run logs for collector and RAG pipeline

## Troubleshooting

- Ollama connection issues: ensure Ollama is running at the configured URL and that model names match.
- Chroma issues: confirm compatibility of installed chromadb/Chroma packages (APIs vary by version).
- netCDF errors: corrupted or unexpected netCDF files may fail to parse — check logs in `real_argo_data/logs`.
- Streamlit warnings: `app_dash_f.py` applies some CSS/config workarounds; ensure Streamlit is a compatible version.

## Development suggestions

- Add a `requirements.txt` or `pyproject.toml` to pin dependencies for reproducible environments.
- Convert key notebook logic into a standalone `data_collector.py` with CLI flags for automation.
- Add tests for document creation, chunking, and the retriever pipeline.
- Add a LICENSE file.

