"use client";

import { useComputedColorScheme } from "@mantine/core";

/**
 * Brand logo. The source PNG ships with a white background and surrounding
 * whitespace, so we crop it with an overflow container + oversized, vertically
 * centered image (ratio tuned to the asset). On light surfaces `multiply`
 * blends the white away; in dark mode we sit the mark on a white badge so it
 * stays legible instead of disappearing.
 */
export function Logo({ height = 40 }: { height?: number }) {
  const scheme = useComputedColorScheme("light", {
    getInitialValueInEffect: true,
  });
  const dark = scheme === "dark";
  const imgHeight = Math.round((height * 78) / 62);

  return (
    <div
      style={{
        overflow: "hidden",
        height,
        display: "inline-flex",
        alignItems: "center",
        borderRadius: dark ? 8 : 0,
        background: dark ? "#fff" : "transparent",
        padding: dark ? "0 10px" : 0,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/worknest logo.png"
        alt="WorkNest"
        style={{
          height: imgHeight,
          marginTop: -Math.round((imgHeight - height) / 2),
          display: "block",
          objectFit: "contain",
          mixBlendMode: "multiply",
        }}
      />
    </div>
  );
}
