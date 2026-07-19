import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles, type Profile } from "@/db/schema";

/**
 * Returns the signed-in user's profile, creating it (with a unique handle)
 * on first sign-in. Returns null when signed out.
 */
export async function ensureProfile(): Promise<Profile | null> {
  const user = await currentUser();
  if (!user) return null;

  const existing = await db.query.profiles.findFirst({
    where: eq(profiles.userId, user.id),
  });
  if (existing) return existing;

  const displayName =
    user.fullName ?? user.firstName ?? user.username ?? "Traveler";
  const base =
    (
      user.username ??
      user.firstName ??
      user.emailAddresses[0]?.emailAddress.split("@")[0] ??
      "traveler"
    )
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 20) || "traveler";

  for (let attempt = 0; attempt < 5; attempt++) {
    const handle =
      attempt === 0
        ? base
        : `${base}${Math.floor(1000 + Math.random() * 9000)}`;
    const [created] = await db
      .insert(profiles)
      .values({
        userId: user.id,
        handle,
        displayName,
        avatarUrl: user.imageUrl,
      })
      .onConflictDoNothing()
      .returning();
    if (created) return created;

    // Conflict: either the handle is taken (retry with suffix) or a
    // concurrent request already created this user's profile.
    const race = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    });
    if (race) return race;
  }
  throw new Error("Could not allocate a unique handle");
}
