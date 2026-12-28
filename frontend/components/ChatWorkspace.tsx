"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage, RegionKey } from "@/lib/types";

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  isSending: boolean;
  selectedRegion: RegionKey;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
}

const STARTER_PROMPTS = [
  "Compare surface temperatures in the Arabian Sea vs the Bay of Bengal.",
  "Which ARGO floats in the Indian Ocean reach depths greater than 2000 dbar?",
  "Summarize the regional dataset coverage across all ocean basins.",
  "What are the typical salinity ranges observed in the Arabian Sea profiles?",
];

const REGION_LABELS: Record<RegionKey, string> = {
  all: "All Basins",
  indian_ocean: "Indian Ocean",
  arabian_sea: "Arabian Sea",
  bay_of_bengal: "Bay of Bengal",
};

function renderFormattedLine(line: string, idx: number) {
  // Highlight WMO numbers and inline `code`
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|WMO\s+\d+)/g);
  return (
    <span key={idx}>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-[#f1f5f9]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={i}
              className="rounded bg-[#060d17] border border-[#1e334d] px-1 py-0.5 font-mono text-[0.85em] text-[#22d3ee]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (/^WMO\s+\d+$/.test(part)) {
          return (
            <span
              key={i}
              className="inline-block rounded bg-[#22d3ee]/10 border border-[#22d3ee]/30 px-1.5 py-0.2 font-mono text-[0.85em] text-[#22d3ee]"
            >
              {part}
            </span>
          );
        }
        return part;
      })}
    </span>
  );
}

function MessageContent({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span className="text-[#22d3ee] select-none">•</span>
              <div>{renderFormattedLine(trimmed.slice(2), i)}</div>
            </div>
          );
        }
        return <p key={i}>{renderFormattedLine(line, i)}</p>;
      })}
    </div>
  );
}

export function ChatWorkspace({
  messages,
  isSending,
  selectedRegion,
  onSendMessage,
  onClearChat,
}: ChatWorkspaceProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || isSending) return;
    setInput("");
    onSendMessage(text);
  }

  return (
    <section className="flex flex-col h-full bg-[#060d17] overflow-hidden">
      {/* Sub-header */}
      <div className="h-10 shrink-0 px-4 border-b border-[#1e334d] bg-[#0c1624]/60 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-[#94a3b8]">
          <span>Context:</span>
          <span className="rounded bg-[#132236] border border-[#1e334d] px-2 py-0.5 font-mono text-[11px] text-[#22d3ee]">
            {REGION_LABELS[selectedRegion]}
          </span>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearChat}
            className="text-[11px] text-[#64748b] hover:text-[#f1f5f9] cursor-pointer"
          >
            Clear conversation
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        {messages.length === 0 ? (
          <div className="max-w-xl mx-auto pt-8 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1e334d] bg-[#0c1624] px-3 py-1 text-[11px] font-mono text-[#22d3ee]">
                LangGraph + ChromaDB ARGO RAG
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#f1f5f9]">
                Query real ARGO oceanographic float profiles
              </h1>
              <p className="text-sm text-[#94a3b8]">
                Ask about temperature, salinity, pressure/depth profiles, or
                specific float WMO numbers across the Indian Ocean, Arabian
                Sea, and Bay of Bengal.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSendMessage(prompt)}
                  className="text-left rounded-xl border border-[#1e334d] bg-[#0c1624] hover:bg-[#132236] hover:border-[#22d3ee]/50 p-3 text-xs text-[#94a3b8] hover:text-[#f1f5f9] transition-colors cursor-pointer leading-relaxed"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-4 py-3 border ${
                      isUser
                        ? "bg-[#132236] border-[#22d3ee]/40 text-[#f1f5f9]"
                        : msg.isError
                          ? "bg-[#2a121a] border-[#f43f5e]/50 text-[#fecdd3]"
                          : "bg-[#0c1624] border-[#1e334d] text-[#e2e8f0]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1 text-[10px] font-mono uppercase tracking-wider text-[#64748b]">
                      <span>{isUser ? "Researcher" : "FloatChat AI"}</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <MessageContent content={msg.content} />
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex justify-start">
                <div className="rounded-xl px-4 py-3 border border-[#1e334d] bg-[#0c1624] text-xs font-mono text-[#22d3ee] flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#22d3ee] animate-ping" />
                  Searching ARGO profiles &amp; synthesizing telemetry...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 p-3 sm:p-4 border-t border-[#1e334d] bg-[#0c1624]/80">
        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto flex items-end gap-2 rounded-xl border border-[#1e334d] bg-[#060d17] p-2 focus-within:border-[#22d3ee]"
        >
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Ask FloatChat about ARGO temperatures, salinity, depths, or WMO IDs..."
            className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-[#f1f5f9] placeholder:text-[#64748b] focus:outline-none max-h-32"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="rounded-lg bg-[#22d3ee] hover:bg-[#38bdf8] disabled:opacity-40 disabled:cursor-not-allowed text-[#060d17] font-semibold text-xs px-3.5 py-2 transition-colors cursor-pointer shrink-0"
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </section>
  );
}
