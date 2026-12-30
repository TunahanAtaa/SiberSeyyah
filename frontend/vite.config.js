import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 5173 değil: Vite ile yazılmış hedefler o portu kullanır, araç kendini tarayabilirdi
  server: { port: 5180, strictPort: true },
})
