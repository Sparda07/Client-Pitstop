"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Each page fades and slides in a little when you arrive on it. */
export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}
