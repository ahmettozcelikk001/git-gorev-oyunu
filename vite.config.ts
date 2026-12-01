import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages yayın yolu: GitHub Actions'ta repo adından otomatik alınır,
// yerelde build alırken aşağıdaki '/git-oyunu/' değerini kendi repo adınızla güncelleyebilirsiniz.
const repoBase = process.env.GITHUB_REPOSITORY
  ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}/`
  : '/git-oyunu/';

export default defineConfig({
  plugins: [react()],
  base: repoBase,
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
