# Ceará Monitor — Plano Técnico

> Painel público de inteligência regional do Estado do Ceará.
> Inspirado no World Monitor (koala73/worldmonitor), mas enxuto, focado e baseado em dados abertos cearenses.
> Documento gerado em 2026-05-31.

---

## 1. Visão

Um portal web público (com possível app desktop/PWA depois) que agrega, correlaciona e
visualiza em um mapa interativo do Ceará as quatro dimensões:

1. **Água & clima** — açudes, chuvas, seca (o "pulso ao vivo" do estado)
2. **Segurança pública** — indicadores criminais por município/AIS
3. **Notícias & política** — feeds de notícias do CE + atividade legislativa (ALECE/vereadores)
4. **Economia & transparência** — indicadores socioeconômicos e gastos públicos

Diferencial vs. fork do World Monitor: stack leve, sem a complexidade do Tauri/276 protos,
focado 100% em fontes cearenses verificadas.

---

## 2. Fontes de dados (verificadas em 2026-05-31)

### 2.1 Água & clima — ⭐⭐⭐⭐⭐ (FASE 0 CONCLUÍDA — API descoberta e integrada)
- **Portal Hidrológico do Ceará** — http://www.hidro.ce.gov.br (FUNCEME + COGERH)
- 155 reservatórios monitorados, atualização a cada 7 minutos. Dados de **hoje**.
- **API REST real (base): `https://api.funceme.br/rest/`** — descoberta capturando o XHR
  do SPA Angular do portal (2026-05-31). Sem auth. Todos retornam JSON `{list:[...]}`.

| Endpoint | Retorno |
|---|---|
| `GET /reservatorio/quantidadeReservatoriosPorReservatorios` | resumo: sangrando, entre_90_e_100, entre_70_e_90, entre_30_e_70, entre_jusante_e_30, abaixo_volume_morto |
| `GET /reservatorio/volumePorReservatoriosMonitorados` | `{list:[{volume: 48.5}]}` — % do volume total do estado |
| `GET /reservatorio/buscarReservatoriosMonitoradosPaginado?reservatorios=&page=1&max=200` | lista dos 155 açudes; cada item tem `nome`, `porcentagem`, `capacidade`, `municipio{nome,latitude,longitude}`, `volume{data,...}` (`totalCount`=155) |

- **Integrado no MVP:** `src/acudes.ts` plota os 155 açudes no mapa (círculo colorido por %,
  tamanho ∝ capacidade) + card de resumo na barra lateral. Proxy de dev: `/api/funceme`.
- Chuvas: rede de 500+ postos pluviométricos (próxima sub-fase — provável mesma base `api.funceme.br`).

### 2.2 Mapa base — ⭐⭐⭐⭐⭐ (testado e funcionando)
- **IBGE Malhas API v3** — GeoJSON dos 184 municípios:
  `https://servicodados.ibge.gov.br/api/v3/malhas/estados/23?formato=application/vnd.geo+json&intrarregiao=municipio`
- Propriedade `codarea` = código IBGE de 7 dígitos (ex.: 2304400 = Fortaleza). WGS84.
- Alternativa offline: projeto `tbrugz/geodata-br` (GeoJSON por estado) ou IPECE "Limites Municipais".

### 2.3 Economia & socioeconômico — ⭐⭐⭐⭐
- **IBGE SIDRA / API de Agregados** — `https://servicodados.ibge.gov.br/api/docs/agregados?versao=2`
  (PIB municipal, população, PNAD, etc., consultável por código de município)
- **IPECE** — https://www.ipece.ce.gov.br (Indicadores Socioeconômicos, IDM municipal, "Ceará em Mapas")

### 2.4 Transparência & contas — ⭐⭐⭐ / ⭐⭐⭐⭐
- **Ceará Transparente — API REST** (descoberta correta; NÃO é CKAN):
  - Base: `https://api-dados-abertos.cearatransparente.ce.gov.br/`
  - Swagger: `https://api-dados-abertos.cearatransparente.ce.gov.br/api-docs/index.html`
  - Cobre Fazenda, Planejamento, Controladoria/Ouvidoria
- **TCE-CE API (SIM)** — gastos municipais:
  - Padrão: `https://api.tce.ce.gov.br/index.php/sim/1_0/<metodo>.<formato>?<campo>=<valor>`
  - Formatos: JSON, CSV, XML, HTML
  - Docs: `https://api-dados-abertos.tce.ce.gov.br/docs/`

### 2.5 Segurança pública — ⭐⭐ (ponto fraco: sem API)
- **SUPESP/SSPDS** — https://www.supesp.ce.gov.br/estatistica-sspds/
- Dados em **PDF + planilhas XLSX/CSV mensais** (CVLI, CVP por município, AIS, raça, idade, etc.)
- Sem API REST → exige **ingestor mensal** (download + parse de planilha).
- Painéis Power BI existem mas não são consumíveis como API.

### 2.6 Política & legislativo — ⭐⭐⭐
- **ALECE** — https://transparencia.al.ce.gov.br (46 deputados; CSV de remuneração/atividade)
- **MCP `Vereadores_Ce`** (já conectado a este ambiente): candidatos, votos, partidos, Instagram, por cidade
- Câmara de Fortaleza — dados abertos municipais

### 2.7 Notícias — ⭐⭐⭐ (validar RSS)
- O Povo — https://www.opovo.com.br (testar `/rss.xml`; recusou conexão no 1º teste — confirmar URL real)
- Diário do Nordeste — https://diariodonordeste.verdesmares.com.br
- G1 Ceará — padrão de RSS do G1 por região
- **Fallback:** se RSS indisponível, scraping leve da home ou Google News RSS filtrado por "Ceará".

### 2.8 Inteligência Regional — ⭐⭐⭐⭐⭐ (INTEGRADO — 2026-06-13)
- **Fonte:** Levantamento Firecrawl de Política e Desenvolvimento por Macrorregião
- **Dados:** 6 macrorregióes (Fortaleza/RMF, Litoral Norte, Litoral Sul, Sertão Central, Vale do Jaguaribe, Cariri)
- **Tópicos:** 35+ fontes cobrindo infraestrutura, tecnologia, economia, educação, saúde, segurança, inovação
- **Formato:** JSON estruturado (`public/data_regional_news.json`)
- **Integração:** Módulo `src/regional-intelligence.ts` + aba dedicada no frontend
- **Atualização:** Trimestral (próxima: 30 de setembro de 2026)

---

### 2.9 Log de verificação ao vivo (2026-05-31)

Testes reais via `curl`:

| Endpoint | Resultado |
|---|---|
| IBGE Malhas `/estados/23` (GeoJSON) | ✅ HTTP 200, 1.3 MB, **184 municípios** confirmados |
| G1 Ceará RSS `g1.globo.com/rss/g1/ceara/` | ✅ RSS XML válido |
| Açudes — ANA/SNIRH SAR | ✅ **resolvido na Fase 0** — fonte oficial aberta, 155 açudes do CE com geometria, % e código IBGE |
| O Povo `/rss/` | ❌ retorna HTML — achar caminho real ou usar Google News RSS |
| Diário do Nordeste `/rss` | ❌ retorna HTML — idem |
| Ceará Transparente API | ⚠️ 301 redirect — seguir pro endpoint final do Swagger |

**Conclusão:** mapa base e 1 fonte de notícias já estão prontos. As fontes de água, demais
notícias e transparência exigem a Fase 0 (descoberta de endpoints) antes de codar a ingestão.

---

## 3. Arquitetura proposta

Padrão **ingest → normalize → store → serve → visualize**, igual em espírito ao World Monitor,
mas muito mais simples.

```
┌─────────────────────────────────────────────────────────────┐
│  INGESTORES (jobs agendados / serverless cron)               │
│  ├─ acudes.ts      a cada 15 min   → Portal Hidrológico      │
│  ├─ chuvas.ts      diário          → FUNCEME                 │
│  ├─ seguranca.ts   mensal          → SUPESP (parse XLSX)     │
│  ├─ economia.ts    semanal         → IBGE SIDRA + IPECE      │
│  ├─ transparencia.ts diário        → Ceará Transparente/TCE  │
│  ├─ politica.ts    diário          → ALECE + MCP Vereadores  │
│  └─ noticias.ts    a cada 30 min   → RSS (O Povo/DN/G1)      │
│                          │                                    │
│                          ▼                                    │
│  NORMALIZAÇÃO → chave comum: código IBGE do município (7díg) │
│                          │                                    │
│                          ▼                                    │
│  STORE: Postgres + PostGIS (Railway/Supabase)               │
│         + camada de cache (snapshots JSON em CDN/edge)       │
│                          │                                    │
│                          ▼                                    │
│  API (Edge Functions): /api/acudes /api/seguranca ...       │
│                          │                                    │
│                          ▼                                    │
│  FRONTEND (Vite + TS): mapa MapLibre/deck.gl + painéis       │
│         + IA local opcional (Ollama) p/ resumos de notícias  │
└─────────────────────────────────────────────────────────────┘
```

### Decisões-chave
- **Chave de junção universal:** código IBGE do município (7 dígitos). Tudo se amarra nele → choropleth, drill-down, correlações.
- **Tempo real só onde faz sentido:** açudes (15 min) e notícias (30 min). O resto é diário/mensal.
- **Snapshot + cache:** ingestores gravam no Postgres E publicam um JSON estático no edge → frontend lê o JSON (rápido, barato, resiliente se a fonte cair).
- **IA local opcional:** Ollama para sumarizar feeds de notícias em "briefs", igual ao World Monitor — sem custo de API, roda no servidor ou na máquina do usuário.

---

## 4. Stack recomendada

| Camada | Escolha | Por quê |
|---|---|---|
| Frontend | **Vite + TypeScript (vanilla ou Svelte)** | Leve, rápido; alinhado ao original |
| Mapa | **MapLibre GL** + **deck.gl** | Open-source, sem token; deck.gl p/ camadas pesadas |
| Globo 3D (opcional) | **globe.gl** | Versão imersiva (ângulo Bugaboo/XR) |
| Backend/API | **Edge Functions (Vercel)** ou **Node no Railway** | Serverless barato; cron nativo |
| Banco | **Postgres + PostGIS** (Railway ou Supabase) | Geoespacial + relacional |
| Jobs | **Cron** (Vercel Cron / Railway / GitHub Actions) | Ingestão agendada |
| IA | **Ollama** (servidor) + fallback Groq/OpenRouter | Resumos sem custo de API |
| i18n | pt-BR (e EN opcional) | Público local |

---

## 5. Roadmap incremental

### Fase 0 — Validação de endpoints (1-2 dias)
- [ ] Inspecionar Network do `hidro.ce.gov.br` → mapear JSON real de açudes/chuvas
- [ ] Testar Swagger do Ceará Transparente → escolher datasets
- [ ] Confirmar RSS de O Povo / Diário do Nordeste / G1 CE
- [ ] Baixar 1 planilha SUPESP e validar parser de colunas
- [ ] Testar MCP `Vereadores_Ce` (já disponível)

### Fase 1 — MVP "Pulso do Ceará" (1 semana)
- Mapa dos 184 municípios (IBGE GeoJSON) ✅ fonte pronta
- Camada de açudes ao vivo (nível %, sangrando/crítico) com cores
- Feed de notícias do CE (lista lateral)
- Deploy público (Vercel) + domínio

### Fase 2 — Camadas completas (2-3 semanas)
- Segurança (choropleth CVLI/CVP por município, ingestor mensal)
- Economia (PIB/pop via SIDRA, IDM via IPECE)
- Transparência (gastos por município via TCE/Ceará Transparente)
- Política (deputados ALECE + vereadores via MCP)
- Painel de detalhe por município (drill-down)

### Fase 3 — Inteligência & polish
- Briefs de notícias por IA (Ollama)
- Índice composto de risco/atenção por município (combina seca+segurança+economia)
- Alertas (açude crítico, pico de criminalidade, evento climático)
- Versão globo 3D / imersiva (diferencial XR)

---

## 6. Riscos & mitigações

| Risco | Mitigação |
|---|---|
| Endpoints FUNCEME não-documentados mudarem | Camada de adaptador isolada; snapshot em cache; monitor de health |
| Segurança só em PDF/XLSX | Ingestor mensal robusto; tolerar atraso (não é tempo real mesmo) |
| RSS de notícias indisponível | Fallback Google News RSS / scraping leve |
| Rate limit / bloqueio das fontes | Cache agressivo no edge; User-Agent honesto; respeitar robots |
| Custo de infra | Tier free Vercel/Railway/Supabase comporta MVP; IA local = sem custo de token |
| Jurídico (dados públicos) | Todas as fontes são oficiais e abertas; citar fonte em cada camada; respeitar AGPL se reusar código do World Monitor |

---

## 7. Próximos passos sugeridos
1. Rodar a **Fase 0** (validação de endpoints) — eu posso fazer agora, testando os JSONs reais.
2. Decidir nome de domínio / identidade (`cearamonitor.com.br`?).
3. Escolher entre **MVP rápido** (Fase 1) ou montar o esqueleto completo do repositório primeiro.
