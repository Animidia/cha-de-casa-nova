import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// O endereço absoluto é exigido pela prévia de link do WhatsApp.
// No Cloudflare Pages, CF_PAGES_URL já existe; VITE_SITE_URL permite usar um domínio próprio.
const site = (process.env.VITE_SITE_URL ?? process.env.CF_PAGES_URL ?? '').replace(/\/$/, '')

export default defineConfig({
  plugins: [react(), { name: 'site-url', transformIndexHtml: html => html.replaceAll('%SITE%', site) }],
})
