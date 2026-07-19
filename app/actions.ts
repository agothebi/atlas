"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { countryMarks } from "@/db/schema";
import countries from "@/data/countries.json";

const validCodes = new Set(countries.map((c) => c.iso2));

async function requireUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Not signed in");
  return userId;
}

export async function setCountryMark(
  countryCode: string,
  status: "visited" | "wishlist",
) {
  const userId = await requireUser();
  if (!validCodes.has(countryCode)) throw new Error("Unknown country");
  await db
    .insert(countryMarks)
    .values({ userId, countryCode, status })
    .onConflictDoUpdate({
      target: [countryMarks.userId, countryMarks.countryCode],
      set: { status },
    });
}

export async function clearCountryMark(countryCode: string) {
  const userId = await requireUser();
  await db
    .delete(countryMarks)
    .where(
      and(
        eq(countryMarks.userId, userId),
        eq(countryMarks.countryCode, countryCode),
      ),
    );
}
