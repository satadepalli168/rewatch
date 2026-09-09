import releaseHandler from './api/releases.js';
import musicHandler from './api/music.js';
import {defineConfig,loadEnv} from 'vite';
export default defineConfig({plugins:[{name:"local-music-api",configureServer(server){process.env.TMDB_READ_TOKEN ||= loadEnv(server.config.mode,process.cwd(),'TMDB_').TMDB_READ_TOKEN;server.middlewares.use("/api/releases",(req,res)=>releaseHandler(req,res));server.middlewares.use("/api/music",(req,res)=>{return musicHandler(req,res);});}}],build:{target:'es2022',rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules'))return 'vendor';}}}},css:{postcss:{}},server:{host:'127.0.0.1'}});
