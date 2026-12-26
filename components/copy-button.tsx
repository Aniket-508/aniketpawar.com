"use client";

import { IconCheck, IconSparkles, IconTerminal } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

interface CopyButtonProps {
  text: string;
  variant: "command" | "prompt";
}

const CopyButton = ({ text, variant }: CopyButtonProps) => {
  const { copied, copy } = useCopyToClipboard();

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
    <Button size="sm" variant="outline" onClick={() => copy(text)}>
      {getIcon()}
      {getLabel()}
    </Button>
  );
};

export { CopyButton };
