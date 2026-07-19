import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { AppShell } from "@/components/app-shell";
import { Landing } from "@/components/landing";
import { db } from "@/db";
import { countryMarks } from "@/db/schema";
import { ensureProfile } from "@/lib/profile";
import type { Marks } from "@/lib/marks-store";

export default async function HomePage() {
  const { userId } = await auth();
  if (!userId) return <Landing />;

  const [, rows] = await Promise.all([
    ensureProfile(),
    db
      .select({
        countryCode: countryMarks.countryCode,
        status: countryMarks.status,
      })
      .from(countryMarks)
      .where(eq(countryMarks.userId, userId)),
  ]);

  const initialMarks: Marks = {};
  for (const row of rows) initialMarks[row.countryCode] = row.status;

  return <AppShell initialMarks={initialMarks} />;
}
