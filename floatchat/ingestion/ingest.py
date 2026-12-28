"""Ingest processed ARGO Markdown documents into ChromaDB."""

import re
import chromadb
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction
from tqdm import tqdm

from floatchat.config import CHROMA_COLLECTION, CHROMA_DIR, DOCS_DIR, EMBEDDING_MODEL

REGION_KEYS = ("arabian_sea", "bay_of_bengal", "indian_ocean")


def detect_region(filename: str) -> str:
    """Infer ocean region from a processed markdown filename."""
    for key in REGION_KEYS:
        if key in filename:
            return key
    if "combined_regional" in filename:
        return "all_regions"
    return "unknown"


def ingest_markdown_docs(batch_size: int = 50) -> int:
    """Load all processed .md profile and summary files into ChromaDB."""
    if not DOCS_DIR.exists():
        raise FileNotFoundError(f"Processed docs directory not found: {DOCS_DIR}")

    ef = SentenceTransformerEmbeddingFunction(model_name=EMBEDDING_MODEL)
    client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    collection = client.get_or_create_collection(
        name=CHROMA_COLLECTION,
        embedding_function=ef,
    )

    md_files = sorted(DOCS_DIR.glob("*.md"))
    if not md_files:
        print(f"No markdown files found in {DOCS_DIR}")
        return 0

    print(f"Found {len(md_files)} markdown documents to ingest...")

    batch_ids: list[str] = []
    batch_docs: list[str] = []
    batch_metas: list[dict] = []

    for md_file in tqdm(md_files, desc="Ingesting"):
        content = md_file.read_text(encoding="utf-8", errors="ignore").strip()
        if not content:
            continue

        region = detect_region(md_file.name)
        wmo_match = re.search(r"[RD](\d+)_(\d+)", md_file.name)
        wmo = wmo_match.group(1) if wmo_match else "summary"
        cycle = int(wmo_match.group(2)) if wmo_match else 0

        batch_ids.append(md_file.stem)
        batch_docs.append(content)
        batch_metas.append({
            "region": region,
            "wmo": wmo,
            "cycle": cycle,
            "source": md_file.name,
        })

        if len(batch_ids) >= batch_size:
            collection.upsert(ids=batch_ids, documents=batch_docs, metadatas=batch_metas)
            batch_ids, batch_docs, batch_metas = [], [], []

    if batch_ids:
        collection.upsert(ids=batch_ids, documents=batch_docs, metadatas=batch_metas)

    count = collection.count()
    print(f"\nChromaDB collection '{CHROMA_COLLECTION}' now has {count} documents.")
    return count


if __name__ == "__main__":
    ingest_markdown_docs()
