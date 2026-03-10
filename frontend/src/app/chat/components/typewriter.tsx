"use client";

import { useState, useEffect, useRef } from "react";

interface TypeWriterProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
}

/**
 * Renders text with a character-by-character typing animation.
 * Only animates on first render; subsequent renders show full text immediately.
 */
export function TypeWriter({
  text,
  speed = 25,
  onComplete,
  className,
}: TypeWriterProps) {
  const [displayedCount, setDisplayedCount] = useState(0);
  const hasAnimatedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (hasAnimatedRef.current || !text) {
      setDisplayedCount(text.length);
      return;
    }

    let i = 0;
    const timer = setInterval(() => {
      i++;
      setDisplayedCount(i);
      if (i >= text.length) {
        clearInterval(timer);
        hasAnimatedRef.current = true;
        onCompleteRef.current?.();
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed]);

  if (!text) return null;

  const displayed = text.slice(0, displayedCount);
  const isTyping = displayedCount < text.length;

  return (
    <span className={className}>
      {displayed}
      {isTyping && <span className="inline-block w-[2px] h-[1em] bg-current opacity-60 ml-[1px] animate-pulse align-text-bottom" />}
    </span>
  );
}
