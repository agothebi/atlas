"use client";

import { Check, Heart } from "lucide-react";
import { toast } from "sonner";
import { factFor } from "@/data/facts";
import { useMarks } from "@/lib/marks-store";
import { cn } from "@/lib/utils";

export function CountryContent({
  iso2,
  name,
  onDone,
}: {
  iso2: string;
  name: string;
  onDone: () => void;
}) {
  const { marks, visitedCount, setMark, clearMark } = useMarks();
  const status = marks[iso2];

  const markVisited = () => {
    if (status === "visited") {
      clearMark(iso2);
      return;
    }
    setMark(iso2, "visited");
    toast(factFor(iso2, name, visitedCount + 1), {
      duration: 5000,
    });
    onDone();
  };

  const markWishlist = () => {
    if (status === "wishlist") {
      clearMark(iso2);
      return;
    }
    setMark(iso2, "wishlist");
    onDone();
  };

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={markVisited}
        className={cn(
          "flex h-14 w-full items-center justify-center gap-3 rounded-2xl font-medium transition-colors",
          status === "visited"
            ? "bg-coral text-white"
            : "bg-coral-tint text-coral hover:bg-coral/15",
        )}
      >
        <Check className="size-5" strokeWidth={2.5} aria-hidden />
        {status === "visited" ? "Been here — tap to remove" : "I've been here"}
      </button>
      <button
        type="button"
        onClick={markWishlist}
        className={cn(
          "flex h-14 w-full items-center justify-center gap-3 rounded-2xl font-medium transition-colors",
          status === "wishlist"
            ? "bg-amber text-navy"
            : "bg-amber-tint text-navy hover:bg-amber/25",
        )}
      >
        <Heart
          className="size-5"
          strokeWidth={2.5}
          fill={status === "wishlist" ? "currentColor" : "none"}
          aria-hidden
        />
        {status === "wishlist" ? "On the wishlist — tap to remove" : "Want to go"}
      </button>
    </div>
  );
}
