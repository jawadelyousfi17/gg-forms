"use client";

import React, { JSX, useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Check, Copy } from "@/components/icons";

const CopyButton = ({
  variant = "ghost",
  size = "sm",
  label,
  textToCopy,
  icon = <Copy />,
  className,
}: {
  className?: string;
  variant?:
    | "default"
    | "secondary"
    | "destructive"
    | "outline"
    | "ghost"
    | "link"
    | null
    | undefined;
  size?:
    | "default"
    | "sm"
    | "xs"
    | "lg"
    | "icon"
    | "icon-xs"
    | "icon-sm"
    | "icon-lg"
    | null
    | undefined;
  label?: string;
  textToCopy: string;
  icon?: JSX.Element;
}) => {
  const [copying, setCopying] = useState(false);
  const handleCopy = async () => {
    setCopying(true);
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {}
  };

  useEffect(() => {
    if (copying) {
      setTimeout(() => setCopying(false), 2000);
    }
  }, [copying]);

  return (
    <Button size={size} variant={variant} className={className} onClick={handleCopy}>
      {copying ? <Check /> : icon} {label ?? ""}
    </Button>
  );
};

export default CopyButton;
