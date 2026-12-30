"use client";

import { useEffect, useState, type ReactNode } from "react";

/** The header turns over with the page's ending, so that fills the whole screen. */
export default function HeaderShell({ className, children }: { className: string; children: ReactNode }) {
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    // The ending counts from the moment it reaches the top of the screen.
    const observer = new IntersectionObserver(([entry]) => setTurned(entry.isIntersecting), {
      rootMargin: "0px 0px -95% 0px",
    });
    observer.observe(document.querySelector("#contact")!);
    return () => observer.disconnect();
  }, []);

  return <header className={`${className} transition-colors ${turned ? "flip" : ""}`}>{children}</header>;
}
