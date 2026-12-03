import react from '@vitejs/plugin-react'
import { loadEnv, type ProxyOptions } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Encaminha /api para o Spring. O cabeçalho Origin é removido para o back tratar
  // a chamada como de mesma origem (o CORS dele só libera localhost:3000 por padrão).
  const apiProxy: Record<string, ProxyOptions> = {
    '/api': {
      target: env.VITE_API_PROXY_TARGET || 'http://localhost:8080',
      changeOrigin: true,
      configure: (proxy) => proxy.on('proxyReq', (request) => request.removeHeader('origin')),
    },
  }

  return {
    plugins: [react()],
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      env: { VITE_MOCK_PREDICT: 'true', VITE_API_URL: '' },
    },
  }
})
