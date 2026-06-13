// Dashboard de Tendências — Análise de evolução temporal por macrorregião
// Visualiza: KPIs, gráficos de linha, heatmap, tópicos emergentes

import {
  DADOS_TENDENCIAS,
  getCorTendencia,
} from "./trends-model";

const CORES_REGIAO: Record<string, string> = {
  "fortaleza-rmf": "#FF6B6B",
  "litoral-norte": "#4ECDC4",
  "litoral-sul": "#45B7D1",
  "sertao-central": "#F9C74F",
  "vale-jaguaribe": "#90BE6D",
  cariri: "#A8DADC",
};

function criarKPICard(
  título: string,
  valor: string | number,
  mudança?: number,
  tipo?: "positivo" | "negativo" | "neutro"
): HTMLElement {
  const card = document.createElement("div");
  card.className = "kpi-card";
  card.style.cssText = `
    background: var(--panel-2);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 14px;
    text-align: center;
    min-width: 140px;
  `;

  const titleEl = document.createElement("p");
  titleEl.style.cssText = `
    margin: 0 0 8px 0;
    font-size: 0.85rem;
    color: var(--muted);
    font-weight: 500;
  `;
  titleEl.textContent = título;
  card.appendChild(titleEl);

  const valorEl = document.createElement("div");
  valorEl.style.cssText = `
    font-size: 24px;
    font-weight: 700;
    color: var(--text);
    margin-bottom: 6px;
  `;
  valorEl.textContent = String(valor);
  card.appendChild(valorEl);

  if (mudança !== undefined) {
    const mudançaEl = document.createElement("div");
    const sinal = mudança > 0 ? "↑" : mudança < 0 ? "↓" : "→";
    const cor =
      tipo === "positivo"
        ? "#22c55e"
        : tipo === "negativo"
          ? "#ef4444"
          : "#f59e0b";
    mudançaEl.style.cssText = `
      font-size: 0.85rem;
      color: ${cor};
      font-weight: 600;
    `;
    mudançaEl.textContent = `${sinal} ${Math.abs(mudança)}%`;
    card.appendChild(mudançaEl);
  }

  return card;
}

function criarGraficoLinha(
  container: HTMLElement,
  regiãoId: string
): void {
  const regiao = DADOS_TENDENCIAS.regiões[regiãoId];
  if (!regiao) return;

  // Dados para o gráfico
  const períodos = DADOS_TENDENCIAS.períodos;
  const valores = períodos.map(
    (p) => regiao.evolução[p]?.intensidade_média || 0
  );

  // Canvas para gráfico SVG simples
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 300 150");
  svg.setAttribute("style", "width: 100%; height: auto; margin: 12px 0;");

  // Eixos
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", "30");
  line.setAttribute("y1", "120");
  line.setAttribute("x2", "280");
  line.setAttribute("y2", "120");
  line.setAttribute("stroke", "var(--line)");
  line.setAttribute("stroke-width", "1");
  svg.appendChild(line);

  const lineY = document.createElementNS("http://www.w3.org/2000/svg", "line");
  lineY.setAttribute("x1", "30");
  lineY.setAttribute("y1", "20");
  lineY.setAttribute("x2", "30");
  lineY.setAttribute("y2", "120");
  lineY.setAttribute("stroke", "var(--line)");
  lineY.setAttribute("stroke-width", "1");
  svg.appendChild(lineY);

  // Pontos e linhas
  const pontos = valores.map((v, idx) => {
    const x = 30 + (idx * 125) / (períodos.length - 1);
    const y = 120 - (v / 100) * 100;
    return { x, y, v };
  });

  // Linha conectando pontos
  const path = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
  const points = pontos.map((p) => `${p.x},${p.y}`).join(" ");
  path.setAttribute("points", points);
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", CORES_REGIAO[regiãoId] || "#999");
  path.setAttribute("stroke-width", "2.5");
  svg.appendChild(path);

  // Círculos nos pontos
  pontos.forEach((p) => {
    const circle = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle"
    );
    circle.setAttribute("cx", String(p.x));
    circle.setAttribute("cy", String(p.y));
    circle.setAttribute("r", "4");
    circle.setAttribute("fill", CORES_REGIAO[regiãoId] || "#999");
    svg.appendChild(circle);

    // Label do valor
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", String(p.x));
    text.setAttribute("y", String(p.y - 12));
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-size", "10");
    text.setAttribute("fill", "var(--text)");
    text.textContent = String(p.v);
    svg.appendChild(text);
  });

  // Labels dos períodos
  períodos.forEach((período, i) => {
    const x = 30 + (i * 125) / (períodos.length - 1);
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", String(x));
    text.setAttribute("y", "135");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-size", "9");
    text.setAttribute("fill", "var(--muted)");
    text.textContent = período;
    svg.appendChild(text);
  });

  container.appendChild(svg);
}

function criarHeatmapTópicos(container: HTMLElement): void {
  const div = document.createElement("div");
  div.className = "heatmap-topicos";
  div.style.cssText = `
    display: grid;
    grid-template-columns: 200px repeat(3, 1fr);
    gap: 8px;
    margin: 16px 0;
    padding: 12px;
    background: var(--panel-2);
    border-radius: 6px;
    overflow-x: auto;
  `;

  // Header
  const headerTópico = document.createElement("div");
  headerTópico.style.cssText = `
    font-weight: 700;
    color: var(--text);
    padding: 8px;
    border-bottom: 2px solid var(--line);
  `;
  headerTópico.textContent = "Tópico";
  div.appendChild(headerTópico);

  DADOS_TENDENCIAS.períodos.forEach((período) => {
    const h = document.createElement("div");
    h.style.cssText = `
      font-weight: 700;
      color: var(--muted);
      padding: 8px;
      text-align: center;
      border-bottom: 2px solid var(--line);
      font-size: 0.85rem;
    `;
    h.textContent = período;
    div.appendChild(h);
  });

  // Linhas de tópicos
  DADOS_TENDENCIAS.tendências_globais.forEach((t) => {
    const nomeEl = document.createElement("div");
    nomeEl.style.cssText = `
      font-weight: 600;
      color: var(--text);
      padding: 8px;
      font-size: 0.85rem;
      word-break: break-word;
    `;
    nomeEl.textContent = t.tópico;
    div.appendChild(nomeEl);

    // Células de intensidade (simuladas)
    const intensidades = [70, 75, 80]; // Exemplo: crescimento
    intensidades.forEach((int) => {
      const cell = document.createElement("div");
      const cor = getCorTendencia(t.trajetória);
      const opacity = (int / 100).toFixed(2);
      cell.style.cssText = `
        background: ${cor}${Math.floor(Number(opacity) * 255).toString(16).padStart(2, "0")};
        padding: 8px;
        text-align: center;
        border-radius: 4px;
        font-size: 0.75rem;
        color: var(--text);
        font-weight: 600;
      `;
      cell.textContent = String(int);
      div.appendChild(cell);
    });
  });

  container.appendChild(div);
}

function criarCardTópicoEmergente(
  tópico: string,
  categoria: string,
  variação: number,
  regiões: string[]
): HTMLElement {
  const card = document.createElement("div");
  card.style.cssText = `
    background: var(--panel-2);
    border: 1px solid #3b82f6;
    border-left: 4px solid #3b82f6;
    border-radius: 6px;
    padding: 12px;
    margin: 8px 0;
  `;

  const título = document.createElement("div");
  título.style.cssText = `
    font-weight: 700;
    color: var(--text);
    margin-bottom: 6px;
  `;
  título.innerHTML = `🆕 ${tópico} <span style="font-size: 0.75rem; color: var(--muted);">${categoria}</span>`;
  card.appendChild(título);

  const detalhes = document.createElement("div");
  detalhes.style.cssText = `
    font-size: 0.85rem;
    color: var(--muted);
    line-height: 1.4;
  `;
  detalhes.innerHTML = `
    <p style="margin: 0;">Variação: <strong style="color: #22c55e;">+${variação}%</strong></p>
    <p style="margin: 4px 0 0 0;">Regiões: ${regiões.join(", ")}</p>
  `;
  card.appendChild(detalhes);

  return card;
}

export async function loadTrendsDashboard(): Promise<void> {
  const container = document.getElementById("trends-dashboard-container");
  if (!container) return;

  container.innerHTML = "";

  // SEÇÃO 1: KPIs Globais
  const kpiSection = document.createElement("div");
  kpiSection.style.cssText = `
    margin-bottom: 24px;
    padding: 16px;
    background: var(--panel-2);
    border-radius: 8px;
  `;

  const kpiTitle = document.createElement("h3");
  kpiTitle.style.cssText = `
    color: var(--text);
    margin: 0 0 14px 0;
    font-size: 18px;
  `;
  kpiTitle.textContent = "📊 KPIs Globais (Mar — Mai 2026)";
  kpiSection.appendChild(kpiTitle);

  const kpiGrid = document.createElement("div");
  kpiGrid.style.cssText = `
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  `;

  const totalRegiões = Object.keys(DADOS_TENDENCIAS.regiões).length;
  const totalTópicos = DADOS_TENDENCIAS.tendências_globais.length;
  const emergentes = DADOS_TENDENCIAS.tendências_globais.filter(
    (t) => t.trajetória === "emergente"
  ).length;
  const crescimento = DADOS_TENDENCIAS.tendências_globais.filter(
    (t) => t.trajetória === "crescimento"
  ).length;

  kpiGrid.appendChild(criarKPICard("Macrorregióes", totalRegiões));
  kpiGrid.appendChild(
    criarKPICard("Tópicos Rastreados", totalTópicos, 15, "positivo")
  );
  kpiGrid.appendChild(
    criarKPICard("Emergentes", emergentes, 100, "positivo")
  );
  kpiGrid.appendChild(
    criarKPICard("Em Crescimento", crescimento, 25, "positivo")
  );

  kpiSection.appendChild(kpiGrid);
  container.appendChild(kpiSection);

  // SEÇÃO 2: Gráficos por Macrorregião
  const graficosSection = document.createElement("div");
  graficosSection.style.cssText = `
    margin-bottom: 24px;
  `;

  const graficosTitle = document.createElement("h3");
  graficosTitle.style.cssText = `
    color: var(--text);
    margin: 0 0 14px 0;
    font-size: 18px;
  `;
  graficosTitle.textContent = "📈 Evolução da Intensidade de Cobertura";
  graficosSection.appendChild(graficosTitle);

  const graficosGrid = document.createElement("div");
  graficosGrid.style.cssText = `
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 16px;
  `;

  Object.entries(DADOS_TENDENCIAS.regiões).forEach(([id, regiao]) => {
    const card = document.createElement("div");
    card.style.cssText = `
      background: var(--panel-2);
      border: 1px solid var(--line);
      border-left: 4px solid ${CORES_REGIAO[id]};
      border-radius: 8px;
      padding: 14px;
    `;

    const title = document.createElement("h4");
    title.style.cssText = `
      color: var(--text);
      margin: 0 0 12px 0;
      font-size: 14px;
    `;
    title.textContent = regiao.nome;
    card.appendChild(title);

    criarGraficoLinha(card, id);

    graficosGrid.appendChild(card);
  });

  graficosSection.appendChild(graficosGrid);
  container.appendChild(graficosSection);

  // SEÇÃO 3: Heatmap de Tópicos
  const heatmapSection = document.createElement("div");
  heatmapSection.style.cssText = `
    margin-bottom: 24px;
  `;

  const heatmapTitle = document.createElement("h3");
  heatmapTitle.style.cssText = `
    color: var(--text);
    margin: 0 0 14px 0;
    font-size: 18px;
  `;
  heatmapTitle.textContent = "🔥 Heatmap: Intensidade de Tópicos por Período";
  heatmapSection.appendChild(heatmapTitle);

  criarHeatmapTópicos(heatmapSection);
  container.appendChild(heatmapSection);

  // SEÇÃO 4: Tópicos Emergentes
  const emergentesSection = document.createElement("div");
  emergentesSection.style.cssText = `
    margin-bottom: 24px;
  `;

  const emergentesTitle = document.createElement("h3");
  emergentesTitle.style.cssText = `
    color: var(--text);
    margin: 0 0 14px 0;
    font-size: 18px;
  `;
  emergentesTitle.textContent = "🆕 Tópicos Emergentes";
  emergentesSection.appendChild(emergentesTitle);

  const topicosEmergentes = DADOS_TENDENCIAS.tendências_globais
    .filter((t: any) => t.trajetória === "emergente" || t.trajetória === "crescimento")
    .slice(0, 3);

  topicosEmergentes.forEach((t: any) => {
    emergentesSection.appendChild(
      criarCardTópicoEmergente(
        t.tópico,
        t.categoria,
        t.variação_percentual,
        t.regiões_afetadas.map((r: any) => DADOS_TENDENCIAS.regiões[r]?.nome || r)
      )
    );
  });

  container.appendChild(emergentesSection);

  // SEÇÃO 5: Comparação Inter-Regiões
  const comparacaoSection = document.createElement("div");
  comparacaoSection.style.cssText = `
    background: var(--panel-2);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 16px;
  `;

  const comparacaoTitle = document.createElement("h3");
  comparacaoTitle.style.cssText = `
    color: var(--text);
    margin: 0 0 14px 0;
    font-size: 18px;
  `;
  comparacaoTitle.textContent = "🗺️ Comparação Inter-Regiões (Maio 2026)";
  comparacaoSection.appendChild(comparacaoTitle);

  const comparacaoTable = document.createElement("div");
  comparacaoTable.style.cssText = `
    display: grid;
    grid-template-columns: 200px repeat(4, 1fr);
    gap: 8px;
    font-size: 0.85rem;
  `;

  // Headers
  const headerRegião = document.createElement("div");
  headerRegião.style.cssText = `
    font-weight: 700;
    color: var(--text);
    padding: 8px;
    border-bottom: 2px solid var(--line);
  `;
  headerRegião.textContent = "Macrorregião";
  comparacaoTable.appendChild(headerRegião);

  ["Tópicos Ativos", "Intensidade", "Novos (mai)", "Tendência"].forEach((h) => {
    const header = document.createElement("div");
    header.style.cssText = `
      font-weight: 700;
      color: var(--muted);
      padding: 8px;
      text-align: center;
      border-bottom: 2px solid var(--line);
    `;
    header.textContent = h;
    comparacaoTable.appendChild(header);
  });

  // Dados
  Object.entries(DADOS_TENDENCIAS.regiões).forEach(([id, regiao]) => {
    const maioData = regiao.evolução["2026-05"];

    const nomeEl = document.createElement("div");
    nomeEl.style.cssText = `
      font-weight: 600;
      color: ${CORES_REGIAO[id]};
      padding: 8px;
    `;
    nomeEl.textContent = regiao.nome;
    comparacaoTable.appendChild(nomeEl);

    const ativos = document.createElement("div");
    ativos.style.cssText = `padding: 8px; text-align: center; color: var(--text);`;
    ativos.textContent = String(maioData.tópicos_ativos);
    comparacaoTable.appendChild(ativos);

    const intensidade = document.createElement("div");
    intensidade.style.cssText = `padding: 8px; text-align: center; color: var(--accent);`;
    intensidade.textContent = String(maioData.intensidade_média);
    comparacaoTable.appendChild(intensidade);

    const novos = document.createElement("div");
    novos.style.cssText = `padding: 8px; text-align: center; color: #22c55e;`;
    novos.textContent = `+${maioData.novos}`;
    comparacaoTable.appendChild(novos);

    const tendencia = document.createElement("div");
    tendencia.style.cssText = `padding: 8px; text-align: center;`;
    const crescimentoPerc = Math.round(
      ((maioData.intensidade_média - regiao.evolução["2026-03"].intensidade_média) /
        regiao.evolução["2026-03"].intensidade_média) *
        100
    );
    tendencia.innerHTML = `<span style="color: #22c55e; font-weight: 600;">↑ ${crescimentoPerc}%</span>`;
    comparacaoTable.appendChild(tendencia);
  });

  comparacaoSection.appendChild(comparacaoTable);
  container.appendChild(comparacaoSection);
}
