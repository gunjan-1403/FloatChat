"""LangChain tools for querying ARGO float profiles and regional data."""

from functools import lru_cache
import chromadb
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction
from langchain_core.tools import tool

from floatchat.config import CHROMA_COLLECTION, CHROMA_DIR, EMBEDDING_MODEL


@lru_cache(maxsize=1)
def _get_collection():
    """Return the cached ChromaDB collection for ARGO profiles."""
    ef = SentenceTransformerEmbeddingFunction(model_name=EMBEDDING_MODEL)
    client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    return client.get_or_create_collection(
        name=CHROMA_COLLECTION,
        embedding_function=ef,
    )


@tool
def search_profiles(query: str, region: str | None = None, limit: int = 6) -> str:
    """Search ARGO float profiles using semantic search.

    Use this for any question about ocean temperature, salinity, depths, or float metadata.
    `region` can be 'indian_ocean', 'arabian_sea', 'bay_of_bengal', or None for all regions.
    """
    col = _get_collection()
    if col.count() == 0:
        return "The vector database is empty. Run `python run_ingest.py` first."

    where = {"region": region} if region else None
    results = col.query(query_texts=[query], n_results=limit, where=where)

    docs = results.get("documents", [[]])[0]
    metas = results.get("metadatas", [[]])[0]
    if not docs:
        return f"No matching profiles found for query: {query}"

    formatted = []
    for doc, meta in zip(docs, metas):
        formatted.append(
            f"[WMO {meta.get('wmo', 'unknown')} | {meta.get('region', 'unknown')} | "
            f"cycle {meta.get('cycle', 0)}]\n{doc[:500]}"
        )
    return "\n\n---\n\n".join(formatted)


@tool
def list_regions() -> str:
    """List available ocean regions and the number of indexed profiles in each."""
    col = _get_collection()
    total = col.count()
    regions = ("indian_ocean", "arabian_sea", "bay_of_bengal")
    lines = [f"Total indexed documents: {total}"]
    for region in regions:
        res = col.get(where={"region": region}, include=[])
        lines.append(f"  - {region}: {len(res['ids'])} documents")
    return "\n".join(lines)
