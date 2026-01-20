import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import process from 'node:process';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
        plugins: [react()],
        define: {
            'process.env.API_KEY': JSON.stringify(env.API_KEY),
            'process.env.SUPABASE_URL': JSON.stringify(env.SUPABASE_URL),
            'process.env.SUPABASE_ANON_KEY': JSON.stringify(env.SUPABASE_ANON_KEY),
            // Fallback for safety
            'process.env': {}
        },
        build: {
            outDir: 'dist',
            sourcemap: false
        },
        server: {
            port: 3000
        }
    };
});