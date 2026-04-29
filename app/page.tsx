"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useEntries } from "@/hooks/use-entries";
import { getTodayDate, formatDateLong } from "@/lib/utils";

const FONT_SIZE = "clamp(64px, 14vw, 200px)";
const BASE_CLS = "font-mono font-thin tabular-nums leading-none text-center w-full";

export default function Home() {
  const { todayEntry, upsertEntry, isLoaded } = useEntries();
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (todayEntry) setInputValue(String(todayEntry.value));
  }, [todayEntry]);

  useEffect(() => {
    if (isEditing) requestAnimationFrame(() => inputRef.current?.focus());
  }, [isEditing]);

  function commit() {
    const num = parseInt(inputValue, 10);
    if (!isNaN(num)) {
      upsertEntry(getTodayDate(), num);
    } else if (todayEntry) {
      setInputValue(String(todayEntry.value));
    } else {
      setInputValue("");
    }
    setIsEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") e.currentTarget.blur();
    if (e.key === "Escape") {
      setInputValue(todayEntry ? String(todayEntry.value) : "");
      setIsEditing(false);
    }
  }

  if (!isLoaded) return null;

  return (
    <main className="flex-1 flex flex-col">
      <div className="px-8 pt-8">
        <p className="text-subtle text-[10px] tracking-[0.25em] uppercase font-mono">
          {formatDateLong(getTodayDate())}
        </p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-8 gap-6">
        <div className="w-full">
          <AnimatePresence mode="wait" initial={false}>
            {isEditing ? (
              <motion.input
                key="input"
                ref={inputRef}
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={commit}
                onKeyDown={handleKeyDown}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.1 }}
                style={{ fontSize: FONT_SIZE }}
                placeholder="0"
                className={`${BASE_CLS} text-foreground bg-transparent outline-none caret-accent placeholder:text-subtle [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
              />
            ) : (
              <motion.button
                key="display"
                onClick={() => setIsEditing(true)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.1 }}
                style={{ fontSize: FONT_SIZE }}
                className={`${BASE_CLS} cursor-text transition-colors duration-200 ${
                  todayEntry ? "text-foreground hover:text-muted" : "text-subtle hover:text-muted"
                }`}
              >
                {todayEntry ? todayEntry.value.toLocaleString("fr-FR") : "—"}
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <p className="text-subtle text-[10px] tracking-[0.3em] uppercase font-mono">
          {isEditing
            ? "↵ enregistrer  ·  esc annuler"
            : todayEntry
            ? "enregistré aujourd'hui"
            : "cliquer pour saisir"}
        </p>
      </div>
    </main>
  );
}
