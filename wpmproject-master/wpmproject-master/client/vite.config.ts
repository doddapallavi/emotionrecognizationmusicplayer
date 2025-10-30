import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig({
  plugins: [
    angular()
  ],
  assetsInclude: ['**/*.shard1', '**/*.json'],
  build: {
    rollupOptions: {
      external: [],
      output: {
        assetFileNames: (assetInfo) => {
          // Handle model files properly
          if (assetInfo.name?.includes('.shard1')) {
            return 'assets/models/[name][extname]';
          }
          if (assetInfo.name?.includes('.json') && assetInfo.name?.includes('manifest')) {
            return 'assets/models/[name][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  },
  server: {
    fs: {
      allow: ['..']
    }
  },
  optimizeDeps: {
    exclude: ['face-api.js']
  }
});

