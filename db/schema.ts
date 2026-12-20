import {integer,sqliteTable,text} from "drizzle-orm/sqlite-core";
export const garage=sqliteTable("garage",{owner:text("owner").primaryKey(),rev:integer("rev").notNull(),payload:text("payload").notNull()});
