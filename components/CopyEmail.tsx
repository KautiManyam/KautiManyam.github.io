"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { contact } from "../app/profile";

export function CopyEmail({ compact = false }: { compact?: boolean }) {
  const [result, setResult] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(contact.email); setResult("Copied"); }
    catch { setResult("Select the email to copy"); }
  }
  return <button className={compact ? "icon-link copy compact-copy" : "copy"} type="button" aria-label={compact ? (result === "Copied" ? "Email copied" : "Copy email") : undefined} title={compact ? (result || "Copy email") : undefined} onClick={copy}>{result === "Copied" ? <Check size={15}/> : <Copy size={15}/>}<span className={compact ? "sr-only" : undefined} aria-live="polite">{result || "Copy email"}</span></button>;
}
