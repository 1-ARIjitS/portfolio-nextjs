"use client";

import { useEffect } from "react";

async function copy(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  // pages served without https have no clipboard to write to
  const area = document.body.appendChild(document.createElement("textarea"));
  area.value = text;
  area.select();
  document.execCommand("copy");
  area.remove();
}

/** Makes every copy button in an article work, with one listener for all of them. */
export default function CopyCode() {
  useEffect(() => {
    const onClick = async ({ target }: MouseEvent) => {
      const button = (target as Element).closest(".copy");
      if (!button) return;
      await copy(button.parentElement!.querySelector("code")!.textContent!);
      button.textContent = "Copied";
      setTimeout(() => (button.textContent = "Copy"), 2000);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
