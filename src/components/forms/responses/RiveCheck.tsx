"use client";

import { useEffect, useState } from "react";
import { useRive } from "@rive-app/react-canvas";

const SRC = "/animations/checkmark-circle.riv";
/** The check's green in the file (ARGB, stored as little-endian bytes). */
const GREEN = [0x47, 0xb9, 0x00, 0xff];
const COLOR_KEY = 0x25;

/** Swap the file's green for the given "#rrggbb" colour. */
const recolour = (data: ArrayBuffer, hex: string) => {
  const bytes = new Uint8Array(data.slice(0));
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (let i = 0; i + 4 < bytes.length; i++) {
    if (
      bytes[i] === COLOR_KEY &&
      GREEN.every((v, j) => bytes[i + 1 + j] === v)
    ) {
      bytes.set([b, g, r, 0xff], i + 1);
    }
  }
  return bytes.buffer;
};

const Player = ({ buffer }: { buffer: ArrayBuffer }) => {
  const { RiveComponent } = useRive({ buffer, autoplay: true });
  return <RiveComponent />;
};

/**
 * The animated check on the thank-you page: a Rive file in /public,
 * drawn in the form's accent colour.
 */
export const RiveCheck = ({
  color,
  className,
}: {
  color: string;
  className?: string;
}) => {
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch(SRC)
      .then((res) => res.arrayBuffer())
      .then((data) => {
        if (!cancelled)
          setBuffer(/^#[0-9a-f]{6}$/i.test(color) ? recolour(data, color) : data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [color]);
  return (
    <div role="img" aria-label="Done" className={className}>
      {buffer && <Player key={color} buffer={buffer} />}
    </div>
  );
};
