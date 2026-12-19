"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { contact } from "../app/profile";

export function CopyEmail() {
  const [result, setResult] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(contact.email); setResult("Copied"); }
    catch { setResult("Select the email to copy"); }
  }
  return <button className="copy" type="button" onClick={copy}>{result === "Copied" ? <Check size={15}/> : <Copy size={15}/>}<span aria-live="polite">{result || "Copy email"}</span></button>;
}
