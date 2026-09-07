import {defineConfig} from 'vite';
export default defineConfig({build:{target:'es2022',rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules'))return 'vendor';}}}},css:{postcss:{}},server:{host:'127.0.0.1'}});
