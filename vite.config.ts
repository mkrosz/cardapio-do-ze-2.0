import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Configuração do Vite.
// Não fixamos "base": o sistema de publicação passa o subcaminho correto no build.
export default defineConfig({
  plugins: [react()],
  test: {
    // Ambiente de navegador simulado para os testes
    environment: 'jsdom',
    globals: false,
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
