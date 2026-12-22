"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { track } from "@/lib/track";

const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", required: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "subject", label: "Subject", type: "text", autoComplete: "off", required: false },
];

type Status = "idle" | "sending" | "sent" | "failed";

const messages: Record<Status, string> = {
  idle: "",
  sending: "Sending message...",
  sent: "Message sent successfully! I'll get back to you soon.",
  failed: "Failed to send message. Please try again or ",
};

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  /** Opens the visitor's own mail app with the message in it, so nothing typed here is ever lost */
  const [draft, setDraft] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", { method: "POST", body: JSON.stringify(data) });
      if (!response.ok) throw new Error(`the server answered ${response.status}`);
      form.reset();
      setStatus("sent");
      track("generate_lead");
    } catch (error) {
      console.error("Contact form:", error);
      const subject = encodeURIComponent(String(data.subject || "Portfolio Contact Form"));
      setDraft(`mailto:arijit.samal@revolut.com?subject=${subject}&body=${encodeURIComponent(String(data.message))}`);
      setStatus("failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {fields.map(({ name, label, ...input }) => (
        <label key={name} className={`field ${name === "subject" ? "sm:col-span-2" : ""}`}>
          <span>
            {label}
            {input.required && " *"}
          </span>
          <input name={name} {...input} />
        </label>
      ))}
      <label className="field sm:col-span-2">
        <span>Message *</span>
        <textarea name="message" rows={5} required />
      </label>
      <div className="flex min-h-11 flex-wrap items-center gap-x-5 gap-y-2 sm:col-span-2">
        <button type="submit" disabled={status === "sending"} className="button">
          Send Message
          <ArrowRight className="nudge h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <p role="status" className={`text-sm ${status === "failed" ? "text-red-700 dark:text-red-400" : "text-muted-foreground"}`}>
          {messages[status]}
          {status === "failed" && (
            <a href={draft} className="link !text-inherit">
              email me directly.
            </a>
          )}
        </p>
      </div>
    </form>
  );
}
