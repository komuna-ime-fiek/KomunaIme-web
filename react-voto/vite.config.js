import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' që versioni i ndërtuar të hapet nga çdo dosje, edhe me Live Server:
//   http://127.0.0.1:5500/react-voto/build/index.html
// Kështu faqja React ndan të njëjtin localStorage me faqen kryesore.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'build',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1000
  }
});
