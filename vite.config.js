import { defineConfig } from 'vite';
import path from 'path';
import babel from '@rollup/plugin-babel';

export default defineConfig({
    build: {
        emptyOutDir: true,
        rollupOptions: {
            plugins: [
                babel({
                    babelHelpers: 'bundled',
                    presets: [['@babel/preset-env', { targets: '> 0.25%, not dead' }]],
                    extensions: ['.js'],
                    exclude: 'node_modules/**',
                }),
            ],
            input: path.resolve(__dirname, 'src/app.js'),
            output: {
                dir: 'dist-new2',
                entryFileNames: 'bundle.js',
                format: 'es',
                exports: 'named',
            },
            preserveEntrySignatures: 'strict',
        },
        minify: 'terser',
        terserOptions: {
            mangle: {
                reserved: ["callInfoDataFunction"],
            },
        },
    },
});


