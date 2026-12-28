import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FloatChat — ARGO Oceanographic Telemetry & AI",
  description:
    "AI-powered oceanographic assistant and float telemetry explorer for the Indian Ocean, Arabian Sea, and Bay of Bengal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#060d17] text-[#f1f5f9] flex flex-col selection:bg-cyan-400/20 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
