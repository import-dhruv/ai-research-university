"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { LearningState } from "@/lib/types";

export interface Note {
  id: string;
  title: string;
  body: string;
  tags: string[];
  linkedConcept?: string;
  created: string;
  updated: string;
}

export interface Experiment {
  id: string;
  name: string;
  hypothesis: string;
  config: string;
  dataset: string;
  hyperparameters: string;
  metrics: string;
  hardware: string;
  duration: string;
  results: string;
  checkpoint: string;
  reproducibility: string;
  status: "planned" | "running" | "complete" | "failed";
  created: string;
}

export interface PaperNote {
  id: string;
  paperId: string;
  status: "queued" | "reading" | "read";
  summary: string;
  critique: string;
  related: string;
  citations: string;
  notes: string;
  updated: string;
}

export interface Idea {
  id: string;
  title: string;
  problem: string;
  existing: string;
  gap: string;
  hypothesis: string;
  experiments: string;
  contribution: string;
  difficulty: string;
  status: "idea" | "exploring" | "validated" | "rejected" | "published";
  created: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  repo: string;
  docs: string;
  architecture: string;
  experiments: string;
  benchmarks: string;
  results: string;
  demo: string;
  report: string;
  updated: string;
}

export interface PaperProgress {
  completed: string[];
  stage: number;
  notes: Record<string, string>;
  reproduced: boolean;
  updated: string;
}

export interface ReviewCard {
  conceptId: string;
  due: string;
  intervalDays: number;
  ease: number;
  reps: number;
}

export interface SchedulePrefs {
  dailyMinutes: number;
  daysPerWeek: number[];
  sessionMinutes: number;
}

export interface UserState {
  version: number;
  displayName: string;
  taskStates: Record<string, LearningState>;
  taskNotes: Record<string, string>;
  evidence: Record<string, string>;
  assessmentScores: Record<string, { score: number; total: number; date: string }[]>;
  reviews: ReviewCard[];
  paperProgress: Record<string, PaperProgress>;
  experimentStates: Record<string, "not_started" | "running" | "completed">;
  ossStatus: Record<string, "interested" | "contributing" | "contributed">;
  notes: Note[];
  experiments: Experiment[];
  paperNotes: PaperNote[];
  ideas: Idea[];
  portfolio: PortfolioItem[];
  prefs: SchedulePrefs;
  onboarded: boolean;
}

const KEY = "airu.state.v1";

const initialState: UserState = {
  version: 1,
  displayName: "Research Engineer",
  taskStates: {},
  taskNotes: {},
  evidence: {},
  assessmentScores: {},
  reviews: [],
  paperProgress: {},
  experimentStates: {},
  ossStatus: {},
  notes: [],
  experiments: [],
  paperNotes: [],
  ideas: [],
  portfolio: [],
  prefs: { dailyMinutes: 90, daysPerWeek: [1, 2, 3, 4, 5], sessionMinutes: 45 },
  onboarded: false,
};

function load(): UserState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return { ...initialState, ...parsed, prefs: { ...initialState.prefs, ...(parsed.prefs ?? {}) } };
  } catch {
    return initialState;
  }
}

type StoreValue = {
  state: UserState;
  hydrated: boolean;
  setState: React.Dispatch<React.SetStateAction<UserState>>;
  setTaskState: (id: string, s: LearningState) => void;
  setAssessmentScore: (conceptId: string, score: number, total: number) => void;
  scheduleReview: (conceptId: string, quality: 0 | 1 | 2 | 3) => void;
  updatePaperProgress: (paperId: string, patch: Partial<PaperProgress>) => void;
  setExperimentState: (id: string, state: "not_started" | "running" | "completed") => void;
  setOssStatus: (id: string, status: "interested" | "contributing" | "contributed") => void;
  reset: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Could not persist state", e);
    }
  }, [state, hydrated]);

  const setTaskState = useCallback((id: string, s: LearningState) => {
    setState((prev) => ({ ...prev, taskStates: { ...prev.taskStates, [id]: s } }));
  }, []);

  const setAssessmentScore = useCallback((conceptId: string, score: number, total: number) => {
    setState((prev) => ({
      ...prev,
      assessmentScores: {
        ...prev.assessmentScores,
        [conceptId]: [...(prev.assessmentScores[conceptId] ?? []), { score, total, date: new Date().toISOString() }],
      },
    }));
  }, []);

  const scheduleReview = useCallback((conceptId: string, quality: 0 | 1 | 2 | 3) => {
    setState((prev) => {
      const old = prev.reviews.find((r) => r.conceptId === conceptId);
      const intervalDays = quality === 0 ? 1 : Math.max(1, Math.round(((old?.intervalDays ?? 1) * (1.3 + quality * 0.45)) * 10) / 10);
      const due = new Date(Date.now() + intervalDays * 86400000).toISOString();
      const rest = prev.reviews.filter((r) => r.conceptId !== conceptId);
      return { ...prev, reviews: [...rest, { conceptId, due, intervalDays, ease: quality, reps: (old?.reps ?? 0) + 1 }] };
    });
  }, []);

  const updatePaperProgress = useCallback((paperId: string, patch: Partial<PaperProgress>) => {
    setState((prev) => {
      const old = prev.paperProgress[paperId] ?? { completed: [], stage: 0, notes: {}, reproduced: false, updated: new Date().toISOString() };
      return { ...prev, paperProgress: { ...prev.paperProgress, [paperId]: { ...old, ...patch, updated: new Date().toISOString() } } };
    });
  }, []);

  const setExperimentState = useCallback((id: string, value: "not_started" | "running" | "completed") => {
    setState((prev) => ({ ...prev, experimentStates: { ...prev.experimentStates, [id]: value } }));
  }, []);

  const setOssStatus = useCallback((id: string, value: "interested" | "contributing" | "contributed") => {
    setState((prev) => ({ ...prev, ossStatus: { ...prev.ossStatus, [id]: value } }));
  }, []);

  const reset = useCallback(() => {
    if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
    setState(initialState);
  }, []);

  const value = useMemo(() => ({ state, hydrated, setState, setTaskState, setAssessmentScore, scheduleReview, updatePaperProgress, setExperimentState, setOssStatus, reset }),
    [state, hydrated, setTaskState, setAssessmentScore, scheduleReview, updatePaperProgress, setExperimentState, setOssStatus, reset]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
