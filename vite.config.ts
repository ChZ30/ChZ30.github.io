import { defineConfig } from 'vite';

// './' makes every file path relative, so the same build works at
// chz30.github.io (a user site) or chz30.github.io/some-repo (a project site).
export default defineConfig({
  base: './',
});
