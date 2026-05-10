import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), viteSingleFile()],
    build: {
      rollupOptions: {
        external: [
          'react', 
          'react/jsx-runtime',
          'react/jsx-dev-runtime',
          'react-dom', 
          'react-dom/client', 
          'lucide-react', 
          'motion/react', 
          'firebase/app', 
          'firebase/auth', 
          'firebase/firestore',
          '@google/genai',
          'clsx',
          'date-fns',
          'tailwind-merge'
        ],
      },
    },
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
