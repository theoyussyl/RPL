import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
    setupFiles: ['./src/test/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{js,jsx}'],
      // Dikecualikan: titik masuk, berkas tes, serta adaptor yang butuh browser/server sungguhan (dicakup tes E2E)
      exclude: ['src/**/*.test.{js,jsx}', 'src/test/**', 'src/main.jsx', 'src/services/cloud.js', 'src/utils/image.js'],
      thresholds: { statements: 60, branches: 50, functions: 60, lines: 60 },
    },
  },
});
