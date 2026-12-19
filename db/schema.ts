import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
export const school = sqliteTable("school", {
  id: integer("id").primaryKey(),
  data: text("data").notNull(),
  rev: integer("rev").notNull(),
});
export const accounts = sqliteTable("accounts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  secret: text("secret").notNull(),
});
export const sessions = sqliteTable("sessions", {
  token: text("token").primaryKey(),
  owner: integer("owner").notNull(),
  expires: integer("expires").notNull(),
});
export const challenges = sqliteTable("challenges", {
  email: text("email").primaryKey(),
  nonce: text("nonce").notNull(),
  digest: text("digest").notNull(),
  expires: integer("expires").notNull(),
  tries: integer("tries").notNull(),
  payload: text("payload").notNull(),
});
export const limits = sqliteTable("limits", {
  bucket: text("bucket").primaryKey(),
  hits: integer("hits").notNull(),
});
