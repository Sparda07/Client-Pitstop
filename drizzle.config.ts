// drizzle-kit settings: `npm run db:generate` turns src/db/schema.ts changes into SQL files in drizzle/.
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
