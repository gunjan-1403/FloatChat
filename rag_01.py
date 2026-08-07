import logging
import chardet
import time
from pathlib import Path
from typing import List, Dict, Any
from langchain_community.embeddings import OllamaEmbeddings
from langchain_community.chat_models import ChatOllama
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.retrievers import BM25Retriever
from langchain.retrievers import EnsembleRetriever
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferWindowMemory
from langchain.prompts import PromptTemplate
from langchain.schema import Document

class ArgoRAGConversational:
    def __init__(
        self,
        data_dir: str = "real_argo_data",
        ollama_url: str = "http://localhost:11434",
        llm_model: str = "llama2",
        embed_model: str = "nomic-embed-text",
        chunk_size: int = 500,
        chunk_overlap: int = 100,
        top_k: int = 20,
        batch_size: int = 50,
        timeout: int = 300,
    ):
        self.data_dir = Path(data_dir)
        self.ollama_url = ollama_url
        self.llm_model = llm_model
        self.embed_model = embed_model
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.top_k = top_k
        self.batch_size = batch_size
        self.timeout = timeout

        self._setup_logging()
        self._ensure_dirs()

        self.llm = None
        self.embedder = None
        self.splitter = None
        self.vector_store = None
        self.retriever = None
        self.conv_chain = None
        self.chunks: List[Document] = []

        self._initialize_components()

    def _setup_logging(self):
        log_dir = self.data_dir / "logs"
        log_dir.mkdir(parents=True, exist_ok=True)
        logging.basicConfig(
            level=logging.INFO,
            format="%(asctime)s - %(levelname)s - %(message)s",
            handlers=[
                logging.FileHandler(log_dir / "rag.log", encoding="utf-8"),
                logging.StreamHandler(),
            ],
        )
        self.logger = logging.getLogger(__name__)

    def _ensure_dirs(self):
        for sub in ["documentation/processed", "vector_stores", "query_logs"]:
            (self.data_dir / sub).mkdir(parents=True, exist_ok=True)

    def _initialize_components(self):
        try:
            self.llm = ChatOllama(
                model=self.llm_model,
                base_url=self.ollama_url,
                temperature=0.05,
                timeout=self.timeout,
            )
            self.embedder = OllamaEmbeddings(
                model=self.embed_model,
                base_url=self.ollama_url,
            )
            self.splitter = RecursiveCharacterTextSplitter(
                chunk_size=self.chunk_size,
                chunk_overlap=self.chunk_overlap,
                separators=["\n\n", "\n", ". ", " "],
                keep_separator=True,
            )
            self.logger.info("Components initialized")
        except Exception as e:
            self.logger.error(f"Initialization error: {e}")
            raise

    def _read_utf8(self, path: Path) -> str:
        raw = path.read_bytes()
        try:
            return raw.decode("utf-8")
        except UnicodeDecodeError:
            enc = chardet.detect(raw)["encoding"] or "latin-1"
            return raw.decode(enc, errors="replace")

    def load_documents(self) -> List[Document]:
        docs = []
        proc_dir = self.data_dir / "documentation" / "processed"
        if not proc_dir.exists():
            self.logger.warning(f"{proc_dir} missing")
            return docs
        for md in proc_dir.glob("*.md"):
            try:
                text = self._read_utf8(md).strip()
                if text:
                    docs.append(Document(page_content=text, metadata={"source": md.name}))
            except Exception as e:
                self.logger.error(f"Load error {md}: {e}")
        self.logger.info(f"Loaded {len(docs)} docs")
        return docs

    def chunk_documents(self, docs: List[Document]) -> List[Document]:
        chunks = []
        for doc in docs:
            try:
                for c in self.splitter.split_documents([doc]):
                    clean_meta = {
                        k: v for k, v in c.metadata.items()
                        if isinstance(v, (str, int, float, bool)) or v is None
                    }
                    chunks.append(Document(page_content=c.page_content, metadata=clean_meta))
            except Exception as e:
                self.logger.error(f"Chunk error: {e}")
        self.logger.info(f"Created {len(chunks)} chunks")
        return chunks

    def load_existing_vector_store(self) -> bool:
        dirpath = self.data_dir / "vector_stores"
        if dirpath.exists() and any(dirpath.iterdir()):
            try:
                self.logger.info("Loading existing vector store")
                self.vector_store = Chroma(
                    persist_directory=str(dirpath),
                    embedding_function=self.embedder,
                    collection_name="argo",
                )
                return True
            except Exception as e:
                self.logger.warning(f"Failed to load existing store: {e}")
        return False

    def build_vector_store(self, chunks: List[Document]):
        try:
            self.logger.info("Building vector store")
            first = chunks[: self.batch_size]
            self.vector_store = Chroma.from_documents(
                documents=first,
                embedding=self.embedder,
                persist_directory=str(self.data_dir / "vector_stores"),
                collection_name="argo",
            )
            for i in range(self.batch_size, len(chunks), self.batch_size):
                subset = chunks[i : i + self.batch_size]
                self.vector_store.add_documents(subset)
                time.sleep(0.1)
            self.vector_store.persist()
            self.logger.info("Vector store ready")
        except Exception as e:
            self.logger.error(f"Store error: {e}")
            raise

    def setup_retriever(self):
        try:
            semantic = self.vector_store.as_retriever(search_kwargs={"k": self.top_k})
            texts = [c.page_content for c in self.chunks]
            if texts:
                keyword = BM25Retriever.from_texts(texts, k=self.top_k)
                self.retriever = EnsembleRetriever([semantic, keyword], [0.6, 0.4])
            else:
                self.retriever = semantic
            self.logger.info("Retriever ready")
        except Exception as e:
            self.logger.error(f"Retriever error: {e}")
            raise

    def setup_conversational_chain(self):
        try:
            prompt = PromptTemplate(
                input_variables=["context", "question", "chat_history"],
                template="""[INST] You are a scientific assistant.
                Example:  
Context: Pressure in ocean varies with depth by about 1 bar per 10 m.  
Question: What’s the pressure at 100 m?  
Answer: Approximately 11 bar (1 bar atmospheric + 10 bar water column).
Use ONLY the Argo context to answer.
If insufficient data, reply "Insufficient Argo data."
Chat History:
{chat_history}
Context:
{context}
Question: {question}
[/INST]""",
            )
            memory = ConversationBufferWindowMemory(
                k=5,
                memory_key="chat_history",
                return_messages=True,
                output_key="answer"
            )
            self.conv_chain = ConversationalRetrievalChain.from_llm(
                llm=self.llm,
                retriever=self.retriever,
                memory=memory,
                combine_docs_chain_kwargs={"prompt": prompt},
                return_source_documents=False,
                output_key="answer",
                verbose=True,
            )
            self.logger.info("Conversation chain ready")
        except Exception as e:
            self.logger.error(f"Chain error: {e}")
            raise

    def run(self) -> bool:
        if not self.load_existing_vector_store():
            docs = self.load_documents()
            if not docs:
                return False
            self.chunks = self.chunk_documents(docs)
            if not self.chunks:
                return False
            self.build_vector_store(self.chunks)
        self.setup_retriever()
        self.setup_conversational_chain()
        return True

    '''def query(self, question: str) -> Dict[str, Any]:
        if not self.conv_chain:
            return {"answer": "Init failed.", "sources": []}
        res = self.conv_chain({"question": question})
        ans = res.get("answer", "")
        srcs = list({d.metadata.get("source", "") for d in res.get("source_documents", [])})
        return {"answer": ans, "sources": srcs}'''
    def query(self, question: str) -> Dict[str, Any]:
        if not self.conv_chain:
            return {"answer": "Init failed.","sources":[]}
    
        res = self.conv_chain({"question": question})
        ans = res.get("answer", "")
    
        # Only return the answer—no sources key
        return {"answer": ans,"sources":[]}

    def reset_conversation(self):
        if self.conv_chain and hasattr(self.conv_chain, "memory"):
            self.conv_chain.memory.clear()

def main():
    rag = ArgoRAGConversational()
    if not rag.run():
        print("Init failed")
        return
    while True:
        q = input("You: ")
        if q.lower() in ("exit", "quit"):
            break
        if q.lower() == "reset":
            rag.reset_conversation()
            continue
        r = rag.query(q)
        print("Bot:", r["answer"])
        if r["sources"]:
            print("Sources:", r["sources"])

if __name__ == "__main__":
    main()
