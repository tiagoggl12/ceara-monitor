import { defineConfig } from "vite";

// Proxies de desenvolvimento para evitar CORS no browser.
// Em produção viram serverless functions (ver PLANO-TECNICO.md, seção 3).
export default defineConfig({
  server: {
    proxy: {
      // RSS de notícias do G1 Ceará
      "/rss/g1-ce": {
        target: "https://g1.globo.com",
        changeOrigin: true,
        rewrite: () => "/rss/g1/ceara/",
      },
      // ANA / SNIRH — SAR (Sistema de Acompanhamento de Reservatórios),
      // módulo Nordeste e Semiárido. Dados abertos oficiais, sem credencial.
      "/api/sar": {
        target: "https://www.snirh.gov.br",
        changeOrigin: true,
        secure: true,
        rewrite: (p) =>
          p.replace(/^\/api\/sar/, "/arcgis/rest/services/IG/SAR/FeatureServer/1/query"),
      },
    },
  },
});
