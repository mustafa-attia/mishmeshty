"use client";

import { motion } from "framer-motion";

export default function CryingCharacter({ celebrating = false }: { celebrating?: boolean }) {
  return (
    <motion.div
      className={`crying-bunny ${celebrating ? "celebrating" : ""}`}
      aria-label={celebrating ? "أرنب سعيد يحتفل" : "أرنب أبيض حزين يبكي"}
      animate={celebrating ? { y: [0, -18, 0], rotate: [0, -5, 5, 0] } : { y: [0, -5, 0] }}
      transition={celebrating ? { duration: 0.75, repeat: Infinity, repeatDelay: 0.15 } : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="bunny-ear left-ear"><span /></div>
      <div className="bunny-ear right-ear"><span /></div>
      <div className="bunny-head">
        <div className="bunny-blush left-blush" />
        <div className="bunny-blush right-blush" />
        <div className="bunny-eye left-eye"><i /></div>
        <div className="bunny-eye right-eye"><i /></div>
        {!celebrating && (
          <>
            <div className="tear left-tear" />
            <div className="tear right-tear" />
          </>
        )}
        <div className="bunny-mouth" />
      </div>
      <div className="bunny-body">
        <div className="bunny-arm left-arm" />
        <div className="bunny-arm right-arm" />
        <motion.div
          className="bunny-heart"
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        >
          ♥
        </motion.div>
      </div>
      <div className="bunny-foot left-foot" />
      <div className="bunny-foot right-foot" />
    </motion.div>
  );
}
