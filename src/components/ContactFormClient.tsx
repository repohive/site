"use client";
import { Button, useToast } from "@repohive/ui-components";

import { useState } from "react";
import { CONTACT_API_URL } from "@/lib/urls";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const toast = useToast();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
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
      toast.success("Message received. The RepoHive engineering team will get back to you shortly.");
      setName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      toast.danger(err instanceof Error ? err.message : "Could not send message.");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rh-card rh-card-padding-lg p-6 sm:p-8 space-y-5"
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
            className="rh-input rh-width-full"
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
            className="rh-input rh-width-full"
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
          className="rh-input rh-width-full"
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
          className="rh-input rh-width-full"
        />
      </label>



      <Button
        type="submit"
        disabled={status === "submitting"}
        loading={status === "submitting"}
        className="w-full sm:w-auto"
      >
        {status === "submitting" ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}
