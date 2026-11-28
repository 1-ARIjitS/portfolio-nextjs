"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Linkedin, Share2 } from "lucide-react";

interface ShareButtonsProps {
  title: string;
  url: string;
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [canUseNativeShare, setCanUseNativeShare] = useState(false);

  useEffect(() => {
    setCanUseNativeShare(typeof navigator !== "undefined" && "share" in navigator);
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) {
      await handleCopyLink();
      return;
    }
    try {
      await navigator.share({ title, url });
    } catch {
      // Cancelled share
    }
  };

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    title
  )}&url=${encodeURIComponent(url)}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    url
  )}`;

  const buttonClass =
    "inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-card text-xs sm:text-sm font-medium text-foreground hover:bg-secondary/70 hover:border-foreground/25 transition-[background-color,border-color] duration-150";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs sm:text-sm text-muted-foreground mr-1">
        Share article:
      </span>

      {canUseNativeShare && (
        <button type="button" onClick={handleNativeShare} className={buttonClass}>
          <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          Share
        </button>
      )}

      <button type="button" onClick={handleCopyLink} className={buttonClass}>
        {copied ? (
          <>
            <Check
              className="h-3.5 w-3.5 text-primary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            Copied link
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            Copy link
          </>
        )}
      </button>

      <a
        href={twitterUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass}
        aria-label="Share on X"
      >
        <XIcon className="h-3.5 w-3.5" />
        Post on X
      </a>

      <a
        href={linkedinUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass}
        aria-label="Share on LinkedIn"
      >
        <Linkedin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        LinkedIn
      </a>
    </div>
  );
}
