import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Claude Code keeps old copies of the repo in .claude/worktrees; their tests aren't this project's.
    exclude: [...configDefaults.exclude, ".claude/**"],
  },
});
