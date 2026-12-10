import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Multi-page build: home, /book/ and /contact/.
export default defineConfig({
  // Expose WEB3FORMS_KEY (and the usual VITE_* vars) to browser code. The Web3Forms key is public by design.
  envPrefix: ['VITE_', 'WEB3FORMS_'],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        book: resolve(import.meta.dirname, 'book/index.html'),
        contact: resolve(import.meta.dirname, 'contact/index.html'),
      },
    },
  },
});
