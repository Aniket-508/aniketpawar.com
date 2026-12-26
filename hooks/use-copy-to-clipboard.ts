"use client";

import { useEffect, useRef, useState } from "react";

const COPIED_DURATION_MS = 2000;

export const useCopyToClipboard = () => {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    window.clearTimeout(timeoutRef.current);
    setCopied(true);
    timeoutRef.current = window.setTimeout(
      () => setCopied(false),
      COPIED_DURATION_MS
    );
  };

  return { copied, copy };
};
