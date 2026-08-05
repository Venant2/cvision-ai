"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

const messages = [
  "Reading Job Description...",
  "Understanding Requirements...",
  "Extracting Candidate Information...",
  "Analyzing Experience...",
  "Matching Skills...",
  "Comparing Candidates...",
  "Ranking Candidates...",
  "Generating Report..."
];

export function LoadingScreen({ isVisible }: { isVisible: boolean }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xl"
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="mb-8 p-4 rounded-full bg-primary/10 text-primary"
        >
          <Sparkles className="w-12 h-12" />
        </motion.div>
        
        <AnimatePresence mode="wait">
          <motion.h2
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-3xl font-medium tracking-tight text-foreground"
          >
            {messages[index]}
          </motion.h2>
        </AnimatePresence>
        
        <div className="mt-12 w-64 h-1 bg-border rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 20, ease: "linear" }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}