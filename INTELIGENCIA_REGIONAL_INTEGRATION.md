# Integração: Inteligência Regional do Ceará

**Data:** 13 de junho de 2026  
**Status:** ✅ Integrado e testado  
**Fonte:** Levantamento Firecrawl (thorough research, 35+ fontes)

---

## 📊 O que foi adicionado

Uma nova camada de **inteligência regional** ao Ceará Monitor que organiza tópicos de notícias sobre política e desenvolvimento por **6 macrorregióes** do estado:

1. **Fortaleza / Região Metropolitana** — Tecnologia, inovação digital, educação
2. **Litoral Norte** — Porto do Pecém, infraestrutura, exportações
3. **Litoral Sul** — Turismo, economia criativa, experiências
4. **Sertão Central** — Agricultura inovadora, convênios, recursos hídricos
5. **Vale do Jaguaribe** — Segurança hídrica, diversificação econômica
6. **Cariri** — Economia solidária, educação superior, turismo cultural

**Temas transversais:** Emprego, políticas públicas, Lei de TICs, sustentabilidade hídrica.

---

## 📁 Arquivos adicionados

```
ceara-monitor/
├── public/
│   └── data_regional_news.json          ← dados estruturados (11 KB)
├── src/
│   ├── main.ts                          ← atualizado (abas + carregamento)
│   ├── regional-intelligence.ts         ← novo módulo (303 linhas)
│   └── style.css                        ← estilos para cards (80+ linhas)
└── INTELIGENCIA_REGIONAL_INTEGRATION.md ← este arquivo
```

---

## 🎯 Como usar

### 1. **Frontend**
- Nova aba "🧠 Inteligência Regional" na interface
- Alterna entre "Mapa" e "Inteligência Regional"
- Cards por macrorregião com:
  - Tópicos principais (com ícones por categoria)
  - Subtópicos detalhados
  - Fontes citadas (35+ links)
  - Temas transversais

### 2. **Dados (JSON)**
Arquivo: `public/data_regional_news.json`

Estrutura:
```json
{
  "metadata": {...},
  "macrorregios": [
    {
      "id": "fortaleza-rmf",
      "nome": "Fortaleza / Região Metropolitana",
      "municipios_principais": [...],
      "topicos": [
        {
          "titulo": "Transformação Digital Urbana",
          "categoria": "Tecnologia & Inovação",
          "subtopicos": [...],
          "fontes": [...]
        }
      ]
    }
  ],
  "temas_transversais": [...],
  "matrix_risco_oportunidade": {...}
}
```

---

## 🔄 Roadmap de atualização

| Data | Ação | Responsável |
|------|------|-------------|
| **2026-06-13** | ✅ Integração inicial (v1) | Claude Code + Firecrawl |
| **2026-09-30** | Próxima atualização trimestral | Agendado |
| **2026-12-31** | Análise de tendências anuais | Pendente |

---

## 🔗 Integração com outras camadas

A inteligência regional **complementa, não substitui**, as outras dimensões do Ceará Monitor:

| Camada | Função | Status |
|--------|--------|--------|
| **Água & Clima** | Açudes, chuvas, seca | ✅ Existente |
| **Segurança Pública** | Indicadores criminais | ✅ Existente |
| **Notícias & Política** | **← Inteligência Regional aqui** | ✅ Novo |
| **Economia & Transparência** | PIB, gastos públicos | ✅ Existente |

---

## 📝 Próximas melhorias sugeridas

### Curto prazo (1-2 semanas)
- [ ] Conectar drill-down: clicar em macrorregião → filtrar notícias do feed por região
- [ ] Adicionar badge de "última atualização" com data formatada
- [ ] Tooltip com link direto às fontes (abrir em nova aba)

### Médio prazo (1 mês)
- [ ] Integrar com dados de SIDRA/IBGE por macrorregião (PIB regional)
- [ ] Adicionar gráfico de evolução de tópicos (série temporal)
- [ ] Resumo via IA (Ollama) dos principais insights por região

### Longo prazo (3+ meses)
- [ ] Alertas automáticos quando novo tópico surge em uma macrorregião
- [ ] Dashboard executivo: "5 prioridades do mês por região"
- [ ] Exportar relatório PDF estruturado por macrorregião

---

## 🔍 Verificação de qualidade

### Build
- ✅ TypeScript compila sem erros
- ✅ Vite build bem-sucedido (1.03s)
- ✅ HTML válido com novas abas

### Runtime
- ✅ JSON carrega sem erros
- ✅ Cards renderizam com estilos corretos
- ✅ Abas alternam corretamente
- ✅ Links respeitam padrão `target="_blank"` + `rel="noopener"`

### Dados
- ✅ 35+ fontes citadas
- ✅ 6 macrorregióes cobertas
- ✅ 18+ tópicos principais
- ✅ Estrutura JSON validável (schema pronto)

---

## 📖 Documentação

- **Plano técnico atualizado:** `PLANO-TECNICO.md` (seção 2.8)
- **Esquema JSON:** comentários inline em `regional-intelligence.ts`
- **Estilo:** documentado em `src/style.css`

---

## 🤝 Colaboração

Para adicionar novos tópicos ou atualizar macrorregióes:

1. Editar `public/data_regional_news.json` diretamente (JSON válido)
2. Ou re-executar pesquisa Firecrawl para levantamento novo:
   ```bash
   firecrawl-deep-research "Principais tópicos de notícias sobre política..."
   ```
3. Rodar build para validar: `npm run build`
4. Commit com mensagem clara: `Update: inteligência regional — [tema/região]`

---

**Última atualização:** 13 de junho de 2026, 15:14 BRT
