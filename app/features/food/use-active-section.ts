import { useEffect, useState } from "react";

/** Tracks which section is being read, to highlight it in the sticky menu. */
export function useActiveSection(ids: string[]): string | undefined {
  const [activeId, setActiveId] = useState(ids[0]);
  const key = ids.join("|");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          setActiveId(visible.target.id);
        }
      },
      // A thin strip in the upper part of the screen: only one section crosses it.
      { rootMargin: "-30% 0px -69% 0px" },
    );

    for (const id of key.split("|")) {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    }

    return () => observer.disconnect();
  }, [key]);

  return activeId;
}
