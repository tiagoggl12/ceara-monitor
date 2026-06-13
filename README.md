# Ceará Monitor

Painel público de inteligência regional do estado do Ceará.
Mapa interativo dos 184 municípios + feed de notícias, como base para as camadas
de água, segurança, economia e política descritas no [plano técnico](./PLANO-TECNICO.md).

> Licença AGPL-3.0-only (inspirado no World Monitor — github.com/koala73/worldmonitor).

## MVP atual

- 🗺️ **Mapa dos 184 municípios** (GeoJSON oficial do IBGE) com hover/clique e nomes
- 💧 **Açudes (fonte oficial)** — 155 reservatórios do Ceará via **ANA/SNIRH – SAR**
  (dados abertos, sem credencial), com geometria real, cor por % do volume e
  card-resumo com o volume total do estado
- 📰 **Feed de notícias do G1 Ceará** (RSS, via proxy)

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de produção em dist/
```

## Stack

- Vite + TypeScript
- MapLibre GL (mapa-base sem token)
- Dados estáticos: `public/data/` (GeoJSON + nomes dos municípios, IBGE)
- Açudes: ArcGIS Feature Service da ANA/SNIRH (GeoJSON), via proxy `/api/sar`

## Estrutura

```
ceara-monitor/
├─ PLANO-TECNICO.md          # plano completo, fontes de dados e roadmap
├─ index.html
├─ vite.config.ts            # proxy de dev p/ RSS do G1 (evita CORS)
├─ public/data/
│  ├─ ceara-municipios.geojson   # 184 municípios, IBGE Malhas API
│  └─ municipios-nomes.json      # código IBGE -> nome
└─ src/
   ├─ main.ts
   ├─ map.ts                 # mapa, municípios e interação
   ├─ acudes.ts              # camada de açudes (ANA/SNIRH – SAR)
   └─ news.ts                # fetch + parse do RSS
```

## Fontes de dados (camada atual)

| Dado | Fonte | Endpoint |
|---|---|---|
| Malha municipal | IBGE Malhas API v3 | `servicodados.ibge.gov.br/api/v3/malhas/estados/23` |
| Nomes municípios | IBGE Localidades | `servicodados.ibge.gov.br/api/v1/localidades/estados/23/municipios` |
| Açudes (155 do CE) | ANA/SNIRH – SAR (oficial) | `snirh.gov.br/arcgis/.../SAR_Reservatorios_Nordeste/MapServer/0/query` (proxy `/api/sar`) |
| Notícias | G1 Ceará RSS | `g1.globo.com/rss/g1/ceara/` |

## Próximos passos

Ver `PLANO-TECNICO.md` — Fase 2 (camadas de segurança, economia e política
amarradas pelo código IBGE do município) e fontes ainda a integrar (chuvas,
RSS de O Povo/Diário do Nordeste, API do Ceará Transparente).

## Notas

- **Produção:** o proxy de RSS do Vite (dev) deve virar uma serverless function
  (Vercel/Railway) para o fetch server-side, evitando CORS.
- **Mapa-base:** o `demotiles` do MapLibre é só para desenvolvimento; trocar por
  estilo próprio ou provedor com chave antes de publicar.
