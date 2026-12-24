"use client";

import { MotionConfig } from "motion/react";

/** Drops movement (keeping fades) for visitors who ask for reduced motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
