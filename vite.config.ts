/// <reference types="vitest/config" />
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages sert le site sous /<nom-du-dépôt>/.
export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/collection_cartes/' : '/',
  plugins: [react(), tailwindcss()],
  // Date de construction, affichée dans « Mes inscriptions » pour vérifier la version.
  define: { __VERSION__: JSON.stringify(new Date().toISOString()) },
  build: {
    chunkSizeWarningLimit: 600,
    // Deux pages : l'appli Team Ulysse et l'appli « Poste de garde » (épinglable à part).
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        posteGarde: resolve(import.meta.dirname, 'poste-garde/index.html'),
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
