"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormStatus {
  type: "idle" | "loading" | "success" | "error";
  message: string;
}

const field =
  "w-full rounded-[8px] border border-input bg-background px-4 text-foreground placeholder:text-muted-foreground/80 text-base transition-[border-color,box-shadow] duration-150 hover:border-foreground/35 focus:border-foreground/60 focus:outline-none focus-visible:outline-none focus:shadow-[0_0_0_3px_hsl(var(--ring)/0.18)]";

export default function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<FormStatus>({
    type: "idle",
    message: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      setStatus({
        type: "error",
        message: "Please fill in all required fields.",
      });
      return;
    }

    setStatus({ type: "loading", message: "Sending message..." });

    try {
      // Loaded on send only, so the page never ships the mail client up front.
      const emailjs = (await import("@emailjs/browser")).default;
      await emailjs.send(
        "service_3ew9t67",
        "template_tu123hy",
        {
          from_name: formData.name,
          from_email: formData.email,
          subject: formData.subject || "Portfolio Contact Form",
          message: formData.message,
          to_email: "arijit.samal@revolut.com",
        },
        "jN4KPTic6keCH-_P2"
      );

      setStatus({
        type: "success",
        message: "Message sent successfully! I'll get back to you soon.",
      });
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      console.error("EmailJS error:", error);
      setStatus({
        type: "error",
        message: "Failed to send message. Please try again or email me directly.",
      });
    }

    setTimeout(() => {
      setStatus({ type: "idle", message: "" });
    }, 5000);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-foreground">
            Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className={cn(field, "h-12")}
            placeholder="Your full name"
          />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-foreground">
            Email *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            className={cn(field, "h-12")}
            placeholder="your.email@example.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="mb-2 block text-sm font-medium text-foreground">
          Subject
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          value={formData.subject}
          onChange={handleInputChange}
          className={cn(field, "h-12")}
          placeholder="What's this about?"
        />
      </div>

      <div className="flex flex-1 flex-col">
        <label htmlFor="message" className="mb-2 block text-sm font-medium text-foreground">
          Message *
        </label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleInputChange}
          required
          rows={6}
          className={cn(field, "min-h-[140px] flex-1 resize-none py-3 leading-relaxed")}
          placeholder="Tell me about your project, idea, or just say hello!"
        />
      </div>

      <div role="status" aria-live="polite">
        {status.message && (
          <p
            className={cn(
              "flex items-center gap-2.5 rounded-[8px] border px-4 py-3 text-sm",
              status.type === "success"
                ? "border-success/30 bg-success/10 text-success"
                : status.type === "error"
                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                  : "border-border bg-secondary text-foreground"
            )}
          >
            {status.type === "success" && (
              <CheckCircle className="h-4 w-4 flex-shrink-0" strokeWidth={1.6} aria-hidden="true" />
            )}
            {status.type === "error" && (
              <AlertCircle className="h-4 w-4 flex-shrink-0" strokeWidth={1.6} aria-hidden="true" />
            )}
            {status.type === "loading" && (
              <span className="h-4 w-4 flex-shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            <span>{status.message}</span>
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status.type === "loading"}
        className="btn-primary w-full sm:w-auto sm:self-start"
      >
        {status.type === "loading" ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Sending...
          </>
        ) : (
          <>
            <Send strokeWidth={1.6} aria-hidden="true" />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
