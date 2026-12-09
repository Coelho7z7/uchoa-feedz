import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

const INTEGRATION_TESTS = "src/**/*.integration.test.ts";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Claude Code keeps old copies of the repo in .claude/worktrees; their tests aren't this project's.
    exclude: [...configDefaults.exclude, ".claude/**"],
    projects: [
      {
        extends: true,
        test: { name: "unit", exclude: [...configDefaults.exclude, ".claude/**", INTEGRATION_TESTS] },
      },
      // These run the server actions against the local Supabase (`npx supabase start`).
      {
        extends: true,
        test: { name: "integration", include: [INTEGRATION_TESTS], setupFiles: ["src/test/integration-setup.ts"] },
      },
    ],
  },
});
