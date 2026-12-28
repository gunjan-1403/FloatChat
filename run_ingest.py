"""Run one-shot ingestion of processed ARGO markdown documents into ChromaDB."""

from floatchat.ingestion.ingest import ingest_markdown_docs

if __name__ == "__main__":
    ingest_markdown_docs()
