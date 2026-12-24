import { cn } from "~/lib/cn";

/** A phrase with every word marked, so the understood ones can fly out of it. */
export function Phrase({ text, className }: { text: string; className?: string }) {
  return (
    <span data-phrase className={cn("[overflow-wrap:anywhere]", className)}>
      {text.split(/(\s+)/).map((word, index) =>
        word.trim() ? (
          // The phrase never changes, so the position is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: see above
          <span key={index} data-word className="inline-block">
            {word}
          </span>
        ) : (
          word
        ),
      )}
    </span>
  );
}
