"use client";

import { useState } from "react";
import { CONTACT_API_URL } from "@/lib/urls";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorText("");
    try {
      const res = await fetch(CONTACT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, message }),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Request failed (${res.status})`);
      }
      setStatus("sent");
      setName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorText(err instanceof Error ? err.message : "Could not send message.");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-line bg-surface p-6 sm:p-8 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-ink">Name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ada Lovelace"
            className="w-full rounded-md border border-line-strong bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted placeholder:opacity-100"
          />
        </label>
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-ink">Work email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ada@company.com"
            className="w-full rounded-md border border-line-strong bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted placeholder:opacity-100"
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Company / GitHub Org</span>
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="github.com/your-org"
          className="w-full rounded-md border border-line-strong bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted placeholder:opacity-100"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">How can we help?</span>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your repositories, self-hosting setup, or enterprise requirements..."
          className="w-full rounded-md border border-line-strong bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted placeholder:opacity-100"
        />
      </label>

      {status === "sent" && (
        <div className="rounded-md border border-ok/40 bg-ok/10 px-4 py-3 text-sm text-ok">
          Message received. The RepoHive engineering team will get back to you shortly.
        </div>
      )}

      {status === "error" && (
        <div className="rounded-md border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">
          {errorText}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="w-full sm:w-auto px-5 py-2.5 rounded-md bg-contrast text-contrast-fg text-sm font-medium hover:bg-accent disabled:opacity-50 transition-colors cursor-pointer"
      >
        {status === "submitting" ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
