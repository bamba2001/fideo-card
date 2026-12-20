"use client";

import { useState } from "react";

export function CopyButton({ text, label = "Copier", className = "" }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-1.5 rounded-full border border-anthracite/15 px-3 py-1.5 text-xs font-semibold text-anthracite/80 transition hover:border-vert hover:text-vert ${className}`}
    >
      {copied ? "✓ Copié" : label}
    </button>
  );
}
