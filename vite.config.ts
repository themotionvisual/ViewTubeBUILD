import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { execFileSync } from 'node:child_process'

// Crown's runtime projection is regenerated exclusively from .viewtube/exchange/**.
execFileSync(process.execPath, [path.resolve(__dirname, 'scripts/generate-crown-control-room.mjs')], { stdio: 'inherit' })

const readBuildValue = (environmentName: string, gitArgs: string[], fallback: string): string => {
  const configured = String(process.env[environmentName] || '').trim()
  if (configured) return configured
  try {
    return execFileSync('git', gitArgs, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || fallback
  } catch {
    return fallback
  }
}

const buildInfo = {
  branch: readBuildValue('VT_BUILD_BRANCH', ['branch', '--show-current'], 'unknown'),
  commit: readBuildValue('VT_BUILD_COMMIT', ['rev-parse', '--short=12', 'HEAD'], 'unknown'),
  builtAt: String(process.env.VT_BUILD_TIME || new Date().toISOString()),
  version: String(process.env.npm_package_version || '0.0.0'),
}

/**
 * Build-only plugin that neutralises developer-noise logging
 * (`console.log` / `console.info` / `console.debug`) in production bundles
 * while deliberately preserving `console.warn` / `console.error` so real
 * diagnostics still surface. Each call is rewritten to an inert no-op
 * (`(()=>{})(...)`), which is syntactically valid in both statement and
 * expression positions. Only project source is touched — never dependencies.
 */
function stripDebugConsole(): Plugin {
  const CALL = /\bconsole\s*\.\s*(log|info|debug)\b/g
  return {
    name: 'vt-strip-debug-console',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('/node_modules/')) return null
      if (!/\.[cm]?[jt]sx?$/.test(id)) return null
      if (!CALL.test(code)) return null
      CALL.lastIndex = 0
      return { code: code.replace(CALL, '(()=>{})'), map: null }
    },
  }
}

/**
 * `flag-icons` ships CSS with two rules per country — `.fi-xx` (4x3
 * background image) AND `.fi-xx.fis` (1x1 square background image) — plus
 * both SVG variants for all ~250 countries. The app only ever uses
 * `<span class="fi fi-XX">` (4x3), never `.fis`, so shipping the square
 * variant is pure waste: 270+ unused `.fis` CSS rules bloat the analytics
 * bundle, and Vite's CSS asset-URL scan drags every 1x1 SVG into
 * `dist/assets/` even though nothing renders it. Strip the square rules
 * before Vite processes the CSS so the `url(../flags/1x1/…)` references
 * disappear and the square SVGs never get emitted.
 */
function trimFlagIconsCss(): Plugin {
  const SQUARE_RULE = /,\.fi-[a-z-]+\.fis\{background-image:url\([^)]+1x1\/[^)]+\)\}/g
  const SQUARE_RULE_STANDALONE = /\.fi-[a-z-]+\.fis\{background-image:url\([^)]+1x1\/[^)]+\)\}/g
  return {
    name: 'vt-trim-flag-icons-css',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('flag-icons') || !id.endsWith('.css')) return null
      const trimmed = code
        .replace(SQUARE_RULE, '')
        .replace(SQUARE_RULE_STANDALONE, '')
      if (trimmed === code) return null
      return { code: trimmed, map: null }
    },
  }
}

// https://vite.dev/config/
// NOTE: Vite 8 uses Rolldown (not Rollup/esbuild) as the bundler, so chunking
// tuning uses Rolldown-native options (`advancedChunks`).
export default defineConfig(() => ({
  plugins: [react(), tailwindcss(), stripDebugConsole(), trimFlagIconsCss()],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
  define: {
    __VT_BRANCH__: JSON.stringify(buildInfo.branch),
    __VT_COMMIT__: JSON.stringify(buildInfo.commit),
    __VT_BUILD_TIME__: JSON.stringify(buildInfo.builtAt),
    __VT_VERSION__: JSON.stringify(buildInfo.version),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Target modern browsers so we don't ship a decade of syntax polyfills to
    // every user; Vercel's default browserslist matches this.
    target: 'es2022',
    cssCodeSplit: true,
    // We deliberately keep sourcemaps off in prod — they double the transfer
    // and were previously the largest slice of assets/ on Vercel.
    sourcemap: false,
    // Heavy analytics views are lazy-loaded now, so a few large-but-deferred
    // chunks are expected and shouldn't spam the build log.
    chunkSizeWarningLimit: 1500,
    // Vite eagerly `<link modulepreload>`s every chunk reachable via static
    // imports from the entry — even ones that only a lazy route actually
    // needs. On a data-heavy app that costs first-paint ~500 kB gzip of chunks
    // (recharts, motion, genai, etc.) most visitors never look at. Filter the
    // preload set down to the true "used on nearly every route" chunks and
    // let the browser fetch the rest on demand when the route resolves.
    modulePreload: {
      polyfill: true,
      resolveDependencies: (_url, deps) => deps.filter((dep) => {
        // Skip heavy libraries that only specific routes actually mount.
        // Route-splitting still applies — Vite still emits the chunk, we just
        // don't tell the browser to fetch it up-front.
        return !/recharts|motion|genai|jszip|bg-removal|google-charts|VtSyncDataVisualsToolbox|GraphsPageCharts|Editor|PerformanceHub|AIBrainCommandInterface|NativeUIKit|Dashboard|lucide/i.test(dep)
      }),
    },
    rollupOptions: {
      output: {
        // Split large, stable third-party libraries into their own long-lived
        // chunks so they cache independently of app code and across routes.
        // Priority: put the most first-paint-critical groups earliest so their
        // rule matches before the catch-all `vendor` group below.
        advancedChunks: {
          groups: [
            { name: 'react-vendor', test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|react-is|scheduler)[\\/]/ },
            { name: 'recharts', test: /[\\/]node_modules[\\/]recharts[\\/]/ },
            { name: 'google-charts', test: /[\\/]node_modules[\\/]react-google-charts[\\/]/ },
            { name: 'motion', test: /[\\/]node_modules[\\/]framer-motion[\\/]/ },
            { name: 'bg-removal', test: /[\\/]node_modules[\\/]@imgly[\\/]background-removal[\\/]/ },
            { name: 'genai', test: /[\\/]node_modules[\\/]@google[\\/]genai[\\/]/ },
            { name: 'jszip', test: /[\\/]node_modules[\\/]jszip[\\/]/ },
            // Splitting Radix out of the shared `ui` chunk lets routes that
            // don't use dialogs/menus (the entire Editor surface, the render
            // benches) skip 70+ kB gzip on first paint.
            { name: 'radix', test: /[\\/]node_modules[\\/]@radix-ui[\\/]/ },
            // dnd-kit is only used by editor/timeline surfaces — never on the
            // dashboard or analytics landing pages.
            { name: 'dnd-kit', test: /[\\/]node_modules[\\/]@dnd-kit[\\/]/ },
            // lucide-react ships ~1kb per icon; keeping it in its own long-
            // lived chunk means an icon change doesn't invalidate app code.
            { name: 'lucide', test: /[\\/]node_modules[\\/]lucide-react[\\/]/ },
          ],
        },
      },
    },
  },
  preview: {
    host: true,
    allowedHosts: [
      'viewtube-3-ed89.onrender.com',
      'viewtube-project-builder-preview-live.onrender.com',
      'viewtube-pr-429-vault-live.onrender.com',
      'viewtube-vault-wave2-live.onrender.com',
      'viewtube-bsbw.onrender.com',
      'viewtube-system-convergence.onrender.com',
      'publisher-3n7h.onrender.com',
      'viewtube-2-j88p.onrender.com',
      'viewtube-em7u.onrender.com',
      'viewtube-1-tpz3.onrender.com',
    ],
  },
  // Pre-bundle the heavy dependency graphs used on first paint so cold dev
  // starts don't dogpile Vite's on-demand transformer with hundreds of
  // Radix/lucide primitives at once.
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react-router-dom',
      'lucide-react',
    ],
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
    host: true, // Listen on all network interfaces (0.0.0.0) so Docker can map the port
    port: 5173,
    strictPort: true,
    proxy: {
      '/api/vt-e1/render-svg-frames': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/vt-e1/render': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/vt-e1/ai': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        cookieDomainRewrite: 'localhost',
      },
      '/billing': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        cookieDomainRewrite: 'localhost',
      },
    },
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      clientPort: 5173,
    },
    watch: {
      usePolling: true, // Ensures hot-reloading detects file saves reliably through the Docker volume
    },
  },
}))
