import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const devAllowedHost = env.DEV_ALLOWED_HOST?.trim()

  return {
    plugins: [react()],
    server: {
      ...(devAllowedHost ? { allowedHosts: [devAllowedHost] } : {}),
      proxy: {
        '/api': 'http://127.0.0.1:3001',
      },
    },
  }
})
