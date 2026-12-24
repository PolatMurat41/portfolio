/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";

export function LogoImage({ src, alt }: { src: string; alt: string }) {
  const [imageError, setImageError] = useState(false);

  if (!src || imageError) {
    return <div className="size-12 p-1.5 border rounded-xl bg-muted flex-none" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className="size-12 p-1.5 border rounded-xl bg-white overflow-hidden object-contain flex-none"
      onError={() => setImageError(true)}
    />
  );
}
