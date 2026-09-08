import musicHandler from './api/music.js';
import {defineConfig} from 'vite';
export default defineConfig({plugins:[{name:"local-music-api",configureServer(server){server.middlewares.use("/api/music",(req,res)=>{res.status=code=>{res.statusCode=code;return res;};res.json=value=>{res.setHeader("Content-Type","application/json");res.end(JSON.stringify(value));};return musicHandler(req,res);});}}],build:{target:'es2022',rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules'))return 'vendor';}}}},css:{postcss:{}},server:{host:'127.0.0.1'}});
