"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Interest } from "@/lib/business";
import { match, type Answers, type Match } from "@/lib/offer";

export type Draft = { name: string; phone: string; interest: Interest | ""; message: string };
const empty: Draft = { name: "", phone: "", interest: "", message: "" };

const start: Answers = { goal: 0, stage: 0, style: 0, week: 1 };

type Ctx = {
  draft: Draft;
  prefill: (d: Partial<Draft>) => void;
  answers: Answers;
  answer: (a: Partial<Answers>) => void;
  /** Null until the visitor has answered something. */
  suggestion: Match | null;
};
const EnquiryContext = createContext<Ctx>({ draft: empty, prefill: () => {}, answers: start, answer: () => {}, suggestion: null });

/** Shares the quiz, the suggestion and the visitor's details between sections. */
export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(empty);
  const [answers, setAnswers] = useState<Answers>(start);
  const [touched, setTouched] = useState(false);
  const prefill = useCallback((d: Partial<Draft>) => setDraft((x) => ({ ...x, ...d })), []);
  const answer = useCallback((a: Partial<Answers>) => {
    setAnswers((x) => ({ ...x, ...a }));
    setTouched(true);
  }, []);
  const value = useMemo(
    () => ({ draft, prefill, answers, answer, suggestion: touched ? match(answers) : null }),
    [draft, prefill, answers, answer, touched],
  );
  return <EnquiryContext.Provider value={value}>{children}</EnquiryContext.Provider>;
}
export const useEnquiry = () => useContext(EnquiryContext);
