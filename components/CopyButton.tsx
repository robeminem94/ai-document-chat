"use client";

import { useState } from "react";

type CopyButtonProps = {
  text: string;
  className?: string;
};

/** navigator.clipboard only exists on HTTPS and localhost. */
function copyWithSelection(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  return copied;
}

export function CopyButton({ text, className = "" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copyText() {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    } else if (!copyWithSelection(text)) {
      return;
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <button
      type="button"
      onClick={copyText}
      className={`rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-950 ${className}`}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
