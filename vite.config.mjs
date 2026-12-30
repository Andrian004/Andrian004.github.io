import { defineConfig } from "vite";

// Andrian004.github.io is a user/organization Pages site served from `/`.
// For a project Pages repo (https://<user>.github.io/<repo>/), derive `/<repo>/`
// automatically from GITHUB_REPOSITORY in Actions, or override via VITE_BASE.
const [owner, repo] = (process.env.GITHUB_REPOSITORY || "").split("/");
const isUserPages =
  owner && repo && repo.toLowerCase() === `${owner.toLowerCase()}.github.io`;
const base =
  process.env.VITE_BASE || (repo && !isUserPages ? `/${repo}/` : "/");

export default defineConfig({
  base,
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
