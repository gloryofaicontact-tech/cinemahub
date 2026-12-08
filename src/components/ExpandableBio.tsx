"use client";

import { useState } from "react";

export default function ExpandableBio({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const truncated = text.length > 500 && !expanded;

  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-2">Biography</h2>
      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
        {truncated ? text.slice(0, 500) + "..." : text}
      </p>
      {text.length > 500 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-primary text-sm mt-1 hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
