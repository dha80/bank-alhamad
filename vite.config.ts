import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative paths so the built app works from any static server
  // (VS Code Live Server "Go Live", a sub-folder, or opening dist/ directly).
  base: './',
  plugins: [react()],
  server: { port: 5174 },
});
