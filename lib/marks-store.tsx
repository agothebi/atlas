"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { setCountryMark, clearCountryMark } from "@/app/actions";

export type MarkStatus = "visited" | "wishlist";
export type Marks = Record<string, MarkStatus>;

type MarksContextValue = {
  marks: Marks;
  visitedCount: number;
  setMark: (iso2: string, status: MarkStatus) => void;
  clearMark: (iso2: string) => void;
};

const MarksContext = createContext<MarksContextValue | null>(null);

export function useMarks() {
  const ctx = useContext(MarksContext);
  if (!ctx) throw new Error("useMarks must be used within MarksProvider");
  return ctx;
}

export function MarksProvider({
  initialMarks,
  children,
}: {
  initialMarks: Marks;
  children: React.ReactNode;
}) {
  const [marks, setMarks] = useState<Marks>(initialMarks);

  const revertKey = useCallback(
    (iso2: string, prevValue: MarkStatus | undefined) => {
      setMarks((cur) => {
        const next = { ...cur };
        if (prevValue === undefined) delete next[iso2];
        else next[iso2] = prevValue;
        return next;
      });
      toast.error("Couldn't save that — check your connection.");
    },
    [],
  );

  // Optimistic: update local state instantly, sync in background, roll the
  // key back (with a toast) only if the server rejects.
  const setMark = useCallback(
    (iso2: string, status: MarkStatus) => {
      let prevValue: MarkStatus | undefined;
      let captured = false;
      setMarks((prev) => {
        if (!captured) {
          prevValue = prev[iso2];
          captured = true;
        }
        return { ...prev, [iso2]: status };
      });
      setCountryMark(iso2, status).catch(() => revertKey(iso2, prevValue));
    },
    [revertKey],
  );

  const clearMark = useCallback(
    (iso2: string) => {
      let prevValue: MarkStatus | undefined;
      let captured = false;
      setMarks((prev) => {
        if (!captured) {
          prevValue = prev[iso2];
          captured = true;
        }
        const next = { ...prev };
        delete next[iso2];
        return next;
      });
      clearCountryMark(iso2).catch(() => revertKey(iso2, prevValue));
    },
    [revertKey],
  );

  const value = useMemo(() => {
    const visitedCount = Object.values(marks).filter(
      (s) => s === "visited",
    ).length;
    return { marks, visitedCount, setMark, clearMark };
  }, [marks, setMark, clearMark]);

  return (
    <MarksContext.Provider value={value}>{children}</MarksContext.Provider>
  );
}
