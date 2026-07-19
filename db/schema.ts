import {
  pgTable,
  text,
  smallint,
  timestamp,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  userId: text("user_id").primaryKey(),
  handle: text("handle").notNull().unique(),
  displayName: text("display_name").notNull(),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const countryMarks = pgTable(
  "country_marks",
  {
    userId: text("user_id").notNull(),
    countryCode: text("country_code").notNull(), // ISO 3166-1 alpha-2
    status: text("status", { enum: ["visited", "wishlist"] }).notNull(),
    yearFirst: smallint("year_first"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.countryCode] }),
    index("country_marks_user_idx").on(t.userId),
  ],
);

export const cityMarks = pgTable(
  "city_marks",
  {
    userId: text("user_id").notNull(),
    cityId: text("city_id").notNull(),
    countryCode: text("country_code").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.cityId] }),
    index("city_marks_user_idx").on(t.userId),
  ],
);

export const landmarkMarks = pgTable(
  "landmark_marks",
  {
    userId: text("user_id").notNull(),
    landmarkId: text("landmark_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.landmarkId] })],
);

export type Profile = typeof profiles.$inferSelect;
export type CountryMark = typeof countryMarks.$inferSelect;
export type CityMark = typeof cityMarks.$inferSelect;
export type LandmarkMark = typeof landmarkMarks.$inferSelect;
