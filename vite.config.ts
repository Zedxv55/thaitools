import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('pdf-lib')) return 'vendor-pdf-lib';
              if (id.includes('pdfjs-dist')) return 'vendor-pdfjs';
              if (id.includes('qrcode')) return 'vendor-qrcode';
              if (id.includes('jszip')) return 'vendor-zip';
              if (id.includes('heic2any')) return 'vendor-heic';
              if (id.includes('exifr')) return 'vendor-exif';
              if (id.includes('marked') || id.includes('dompurify')) return 'vendor-markdown';
              if (id.includes('js-yaml')) return 'vendor-yaml';
              if (id.includes('jsqr') || id.includes('jsbarcode')) return 'vendor-barcode';
              if (id.includes('gifenc') || id.includes('omggif')) return 'vendor-gif';
              if (id.includes('/diff/')) return 'vendor-diff';
              if (
                id.includes('react-dom') ||
                id.includes('react-router') ||
                id.includes('react-helmet') ||
                id.includes('/react/')
              ) {
                return 'vendor-react';
              }
            }
            return undefined;
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
