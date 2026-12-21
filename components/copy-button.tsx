"use client";

import { IconCheck, IconSparkles, IconTerminal } from "@tabler/icons-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

interface CopyButtonProps {
  text: string;
  variant: "command" | "prompt";
}

const CopyButton = ({ text, variant }: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getIcon = () => {
    if (copied) {
      return <IconCheck />;
    }
    if (variant === "command") {
      return <IconTerminal />;
    }
    return <IconSparkles />;
  };

  const getLabel = () => {
    if (copied) {
      return "Copied!";
    }
    if (variant === "command") {
      return "Command";
    }
    return "Prompt";
  };

  return (
    <Button size="sm" variant="outline" onClick={handleCopy}>
      {getIcon()}
      {getLabel()}
    </Button>
  );
};

export { CopyButton };
