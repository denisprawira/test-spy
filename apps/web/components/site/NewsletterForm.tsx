"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { EASE_OUT_EXPO } from "@/lib/intro";
import { cn } from "@/lib/cn";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Email field (52px, rule-2 border that turns ink on focus). Errors use a 2px
 * ink border plus a plain-language message, never colour alone. There is no
 * mailing-list backend in this build, so a valid address shows the
 * confirmation state locally.
 */
export function NewsletterForm({ className }: { className?: string }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return setError("Enter your email address.");
    if (!EMAIL.test(value.trim())) return setError("That doesn’t look like an email address. Try one like you@example.com.");
    setError(null);
    setDone(true);
  }

  return (
    <div className={cn("relative", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div
            key="done"
            role="status"
            className="flex min-h-[78px] flex-col justify-end gap-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          >
            <p className="type-display text-[28px] leading-none tracking-[-0.01em]">
              You’re on the list<span className="text-accent">.</span>
            </p>
            <p className="type-body-sm text-ink-2">We’ll write when the next collection or lookbook lands.</p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={submit}
            className="flex flex-col gap-3 lg:flex-row lg:items-end"
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35 }}
          >
            <div className="flex w-full flex-col gap-2 lg:w-[400px]">
              <label htmlFor={id} className="type-caption text-ink-2">
                Email address
              </label>
              <input
                id={id}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-err` : undefined}
                className={cn(
                  "h-[52px] w-full bg-paper px-4 type-label text-ink outline-none placeholder:text-muted focus:border-ink",
                  error ? "border-2 border-ink" : "border border-rule-2",
                )}
              />
            </div>
            <Button type="submit" className="h-[52px] w-full lg:w-auto">
              Subscribe
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {error && !done && (
          <motion.p
            id={`${id}-err`}
            role="alert"
            className="mt-2 type-caption text-ink lg:absolute lg:left-0 lg:top-full"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
