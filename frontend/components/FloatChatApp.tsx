"use client";

import { useCallback, useEffect, useState } from "react";
import { BasinMap } from "@/components/BasinMap";
import { ChatWorkspace } from "@/components/ChatWorkspace";
import { FloatExplorer } from "@/components/FloatExplorer";
import { HeaderBar, type MobileTab } from "@/components/HeaderBar";
import { ProfileInspector } from "@/components/ProfileInspector";
import type {
  ArgoDatasetResponse,
  ArgoProfile,
  ChatMessage,
  OceanRegion,
  RegionKey,
  RegionStats,
} from "@/lib/types";

export function FloatChatApp() {
  const [selectedRegion, setSelectedRegion] = useState<RegionKey>("all");
  const [mobileTab, setMobileTab] = useState<MobileTab>("chat");

  const [stats, setStats] = useState<Partial<Record<OceanRegion, RegionStats>>>({});
  const [profiles, setProfiles] = useState<ArgoProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<ArgoProfile | null>(null);

  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [apiDetail, setApiDetail] = useState<string | undefined>(undefined);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDataset() {
      try {
        const res = await fetch("/api/argo-data");
        if (!res.ok) return;
        const data = (await res.json()) as ArgoDatasetResponse;
        if (!active) return;
        setStats(data.stats ?? {});
        setProfiles(data.profiles ?? []);
        if (data.profiles?.length > 0) {
          setSelectedProfile(data.profiles[0]);
        }
      } catch {
        // Keep empty state gracefully
      }
    }

    async function checkHealth() {
      try {
        const res = await fetch("/api/health");
        const data = (await res.json()) as { online?: boolean; detail?: string };
        if (!active) return;
        setApiOnline(Boolean(data.online));
        setApiDetail(data.detail);
      } catch {
        if (!active) return;
        setApiOnline(false);
        setApiDetail("Could not check API health");
      }
    }

    loadDataset();
    checkHealth();
    const timer = setInterval(checkHealth, 15000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const now = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: text,
        timestamp: now,
        region: selectedRegion,
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsSending(true);
      setMobileTab("chat");

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, region: selectedRegion }),
        });

        const data = (await res.json()) as { answer?: string; error?: string };
        const replyTime = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        if (!res.ok || !data.answer) {
          setMessages((prev) => [
            ...prev,
            {
              id: `e-${Date.now()}`,
              role: "assistant",
              content:
                data.error ?? "Unexpected error communicating with FloatChat API.",
              timestamp: replyTime,
              isError: true,
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: data.answer!,
              timestamp: replyTime,
            },
          ]);
          setApiOnline(true);
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            content:
              "Network error reaching /api/chat. Ensure the Python FastAPI server is running.",
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            isError: true,
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [selectedRegion]
  );

  const handleAskAboutProfile = useCallback(
    (profile: ArgoProfile) => {
      setSelectedProfile(profile);
      sendMessage(
        `Analyze ARGO float WMO ${profile.wmo} (cycle ${profile.cycle}) in the ${profile.region.replaceAll("_", " ")} at ${profile.latitude.toFixed(2)}°, ${profile.longitude.toFixed(2)}° and summarize its temperature and salinity profile.`
      );
    },
    [sendMessage]
  );

  return (
    <div className="h-screen flex flex-col bg-[#060d17] text-[#f1f5f9] overflow-hidden">
      <HeaderBar
        selectedRegion={selectedRegion}
        onSelectRegion={setSelectedRegion}
        apiOnline={apiOnline}
        apiDetail={apiDetail}
        mobileTab={mobileTab}
        onSelectMobileTab={setMobileTab}
        totalProfiles={profiles.length}
      />

      <main className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[320px_1fr_360px]">
        {/* Left Rail: Explorer */}
        <div
          className={`min-h-0 ${
            mobileTab === "floats" ? "block" : "hidden"
          } xl:block`}
        >
          <FloatExplorer
            stats={stats}
            profiles={profiles}
            selectedRegion={selectedRegion}
            onSelectRegion={setSelectedRegion}
            selectedProfileId={selectedProfile?.id ?? null}
            onSelectProfile={(p) => {
              setSelectedProfile(p);
              if (mobileTab === "floats") setMobileTab("map");
            }}
            onAskAboutProfile={handleAskAboutProfile}
          />
        </div>

        {/* Center Stage: Chat */}
        <div
          className={`min-h-0 ${
            mobileTab === "chat" ? "block" : "hidden"
          } xl:block`}
        >
          <ChatWorkspace
            messages={messages}
            isSending={isSending}
            selectedRegion={selectedRegion}
            onSendMessage={sendMessage}
            onClearChat={() => setMessages([])}
          />
        </div>

        {/* Right Panel: Map & Inspector */}
        <aside
          className={`min-h-0 flex flex-col bg-[#0c1624] border-l border-[#1e334d] overflow-hidden ${
            mobileTab === "map" ? "flex" : "hidden"
          } xl:flex`}
        >
          <BasinMap
            profiles={profiles}
            selectedRegion={selectedRegion}
            selectedProfileId={selectedProfile?.id ?? null}
            onSelectProfile={setSelectedProfile}
          />
          <ProfileInspector
            profile={selectedProfile}
            onAskAboutProfile={handleAskAboutProfile}
          />
        </aside>
      </main>
    </div>
  );
}
