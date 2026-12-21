"use client";
import { useEffect, useState } from "react";

/** The last listed section whose top has passed the middle of the screen. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let queued = 0;
    const read = () => {
      queued = 0;
      let current = ids[0];
      for (const id of ids.slice(1)) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.5) current = id;
      }
      setActive(current);
    };
    const on = () => {
      queued ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(queued);
    };
  }, [ids]);
  return active;
}
