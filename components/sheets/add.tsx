import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function AddContent() {
  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          placeholder="Search a country or city…"
          className="h-12 rounded-full border-border bg-muted pl-11 text-base"
          disabled
        />
      </div>
      <p className="px-1 text-sm text-muted-foreground">
        Search goes live with the globe — the next stage of the build.
      </p>
    </div>
  );
}
