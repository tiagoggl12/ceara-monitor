// Dashboard de Tendências v2 — Layout linear com scroll único
// UX: Sem abas, hierarquia clara, gráficos Chart.js legíveis

import Chart from "chart.js/auto";
import { DADOS_TENDENCIAS } from "./trends-model";

const CORES_REGIAO: Record<string, string> = {
  "fortaleza-rmf": "#FF6B6B",
  "litoral-norte": "#4ECDC4",
  "litoral-sul": "#45B7D1",
  "sertao-central": "#F9C74F",
  "vale-jaguaribe": "#90BE6D",
  cariri: "#A8DADC",
};

interface ChartInstance {
  destroy: () => void;
}

const charts: ChartInstance[] = [];

function criarSection(
  título: string,
  ícone: string,
  descrição?: string
): HTMLElement {
  const section = document.createElement("section");
  section.style.cssText = `
    padding: 32px 0;
    border-bottom: 1px solid var(--line);
  `;

  const header = document.createElement("div");
  header.style.cssText = `
    margin-bottom: 24px;
  `;

  const title = document.createElement("h2");
  title.style.cssText = `
    font-size: 24px;
    font-weight: 800;
    color: var(--text);
    margin: 0 0 8px 0;
    letter-spacing: -0.5px;
  `;
  title.innerHTML = `${ícone} ${título}`;
  header.appendChild(title);

  if (descrição) {
    const desc = document.createElement("p");
    desc.style.cssText = `
      color: var(--muted);
      margin: 0;
      font-size: 14px;
      line-height: 1.5;
    `;
    desc.textContent = descrição;
    header.appendChild(desc);
  }

  section.appendChild(header);
  return section;
}

function criarKPIGrid(): HTMLElement {
  const grid = document.createElement("div");
  grid.style.cssText = `
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    margin-bottom: 32px;
  `;

  const kpis = [
    {
      label: "Macrorregióes Ativas",
      valor: "6",
      mudança: "+2 desde fev",
      cor: "#4ECDC4",
    },
    {
      label: "Tópicos Rastreados",
      valor: "18+",
      mudança: "+4 novos em mai",
      cor: "#FF6B6B",
    },
    {
      label: "Emergentes",
      valor: "1",
      mudança: "+100% vs abr",
      cor: "#3b82f6",
    },
    {
      label: "Em Crescimento",
      valor: "4",
      mudança: "+25% média",
      cor: "#22c55e",
    },
  ];

  kpis.forEach((kpi) => {
    const card = document.createElement("div");
    card.style.cssText = `
      background: var(--panel-2);
      border: 1px solid var(--line);
      border-left: 4px solid ${kpi.cor};
      border-radius: 8px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    `;

    const label = document.createElement("p");
    label.style.cssText = `
      margin: 0;
      font-size: 13px;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
    `;
    label.textContent = kpi.label;
    card.appendChild(label);

    const valor = document.createElement("div");
    valor.style.cssText = `
      font-size: 32px;
      font-weight: 800;
      color: var(--text);
      line-height: 1;
    `;
    valor.textContent = kpi.valor;
    card.appendChild(valor);

    const mudança = document.createElement("p");
    mudança.style.cssText = `
      margin: 0;
      font-size: 12px;
      color: ${kpi.cor};
      font-weight: 600;
    `;
    mudança.textContent = kpi.mudança;
    card.appendChild(mudança);

    grid.appendChild(card);
  });

  return grid;
}

function criarGraficoLinhaPorRegiao(): HTMLElement {
  const container = document.createElement("div");
  container.style.cssText = `
    background: var(--panel-2);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 24px;
    margin-bottom: 32px;
  `;

  const canvasWrapper = document.createElement("div");
  canvasWrapper.style.cssText = `
    position: relative;
    height: 300px;
    margin-bottom: 16px;
  `;

  const canvas = document.createElement("canvas");
  canvasWrapper.appendChild(canvas);
  container.appendChild(canvasWrapper);

  // Dados para o gráfico
  const períodos = DADOS_TENDENCIAS.períodos;
  const datasets = Object.entries(DADOS_TENDENCIAS.regiões).map(
    ([id, regiao]) => {
      const dados = períodos.map(
        (p) => regiao.evolução[p]?.intensidade_média || 0
      );
      return {
        label: regiao.nome,
        data: dados,
        borderColor: CORES_REGIAO[id],
        backgroundColor: CORES_REGIAO[id] + "20",
        borderWidth: 2.5,
        tension: 0.4,
        fill: false,
        pointRadius: 5,
        pointBackgroundColor: CORES_REGIAO[id],
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      };
    }
  );

  const ctx = canvas.getContext("2d");
  if (ctx) {
    const chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: períodos,
        datasets: datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: "index",
        },
        plugins: {
          legend: {
            display: true,
            position: "bottom",
            labels: {
              color: "var(--muted)",
              font: { size: 12, weight: "bold" },
              padding: 16,
              usePointStyle: true,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              color: "var(--muted)",
              font: { size: 11 },
            },
            grid: {
              color: "var(--line)",
            },
          },
          x: {
            ticks: {
              color: "var(--muted)",
              font: { size: 11 },
            },
            grid: {
              display: false,
            },
          },
        },
      },
    });
    charts.push(chart);
  }

  // Legenda explicativa
  const legenda = document.createElement("p");
  legenda.style.cssText = `
    margin: 0;
    font-size: 12px;
    color: var(--muted);
    font-style: italic;
  `;
  legenda.textContent =
    "📈 Intensidade média de cobertura de tópicos por período. Quanto maior, mais notícias sobre desenvolvimento naquela região.";
  container.appendChild(legenda);

  return container;
}

function criarComparativoRegioes(): HTMLElement {
  const container = document.createElement("div");
  container.style.cssText = `
    background: var(--panel-2);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 24px;
    overflow-x: auto;
    margin-bottom: 32px;
  `;

  const table = document.createElement("table");
  table.style.cssText = `
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  `;

  // Header
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  headerRow.style.borderBottom = "2px solid var(--line)";

  ["Macrorregião", "Tópicos Ativos", "Intensidade", "Novos (mai)", "Tendência"].forEach(
    (h) => {
      const th = document.createElement("th");
      th.style.cssText = `
        text-align: left;
        padding: 12px 16px;
        font-weight: 700;
        color: var(--text);
        background: var(--panel);
      `;
      th.textContent = h;
      headerRow.appendChild(th);
    }
  );
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Body
  const tbody = document.createElement("tbody");
  Object.entries(DADOS_TENDENCIAS.regiões).forEach(([id, regiao]) => {
    const maioData = regiao.evolução["2026-05"];
    const marcoData = regiao.evolução["2026-03"];
    const crescimento = Math.round(
      ((maioData.intensidade_média - marcoData.intensidade_média) /
        marcoData.intensidade_média) *
        100
    );

    const row = document.createElement("tr");
    row.style.borderBottom = "1px solid var(--line)";

    const regionCell = document.createElement("td");
    regionCell.style.cssText = `
      padding: 12px 16px;
      color: ${CORES_REGIAO[id]};
      font-weight: 600;
    `;
    regionCell.textContent = regiao.nome;
    row.appendChild(regionCell);

    const ativosCell = document.createElement("td");
    ativosCell.style.cssText = "padding: 12px 16px; color: var(--text);";
    ativosCell.textContent = String(maioData.tópicos_ativos);
    row.appendChild(ativosCell);

    const intensidadeCell = document.createElement("td");
    intensidadeCell.style.cssText =
      "padding: 12px 16px; color: var(--accent); font-weight: 600;";
    intensidadeCell.textContent = String(maioData.intensidade_média);
    row.appendChild(intensidadeCell);

    const novosCell = document.createElement("td");
    novosCell.style.cssText = "padding: 12px 16px; color: #22c55e; font-weight: 600;";
    novosCell.textContent = `+${maioData.novos}`;
    row.appendChild(novosCell);

    const tendenciaCell = document.createElement("td");
    tendenciaCell.style.cssText = "padding: 12px 16px;";
    const cor = crescimento > 0 ? "#22c55e" : crescimento < 0 ? "#ef4444" : "#f59e0b";
    const sinal = crescimento > 0 ? "↑" : crescimento < 0 ? "↓" : "→";
    tendenciaCell.innerHTML = `<span style="color: ${cor}; font-weight: 600;">${sinal} ${Math.abs(crescimento)}%</span>`;
    row.appendChild(tendenciaCell);

    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  container.appendChild(table);

  return container;
}

function criarTopicoCard(
  tópico: string,
  categoria: string,
  tendência: "crescimento" | "declínio" | "estável" | "emergente",
  variação: number,
  regiões: string[]
): HTMLElement {
  const card = document.createElement("div");
  const cores: Record<string, string> = {
    crescimento: "#22c55e",
    emergente: "#3b82f6",
    declínio: "#ef4444",
    estável: "#f59e0b",
  };
  const cor = cores[tendência];

  card.style.cssText = `
    background: var(--panel-2);
    border: 1px solid var(--line);
    border-left: 4px solid ${cor};
    border-radius: 6px;
    padding: 14px;
  `;

  const título = document.createElement("div");
  título.style.cssText = `
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 8px;
    margin-bottom: 8px;
  `;

  const nome = document.createElement("strong");
  nome.style.cssText = `
    color: var(--text);
    font-size: 14px;
    flex: 1;
  `;
  nome.textContent = tópico;
  título.appendChild(nome);

  const badge = document.createElement("span");
  badge.style.cssText = `
    background: ${cor}30;
    color: ${cor};
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  `;
  badge.textContent = `${variação > 0 ? "+" : ""}${variação}%`;
  título.appendChild(badge);

  card.appendChild(título);

  const info = document.createElement("p");
  info.style.cssText = `
    margin: 0 0 6px 0;
    font-size: 12px;
    color: var(--muted);
  `;
  info.textContent = categoria;
  card.appendChild(info);

  const regiõesEl = document.createElement("p");
  regiõesEl.style.cssText = `
    margin: 0;
    font-size: 12px;
    color: var(--text);
  `;
  regiõesEl.innerHTML = `<strong>Regiões:</strong> ${regiões.slice(0, 2).join(", ")}${regiões.length > 2 ? ` +${regiões.length - 2}` : ""}`;
  card.appendChild(regiõesEl);

  return card;
}

export async function loadTrendsDashboardV2(): Promise<void> {
  const container = document.getElementById("trends-dashboard-container");
  if (!container) return;

  container.innerHTML = "";
  container.style.cssText = `
    max-width: 1200px;
    margin: 0 auto;
    padding: 48px 24px;
  `;

  // SEÇÃO 1: KPIs
  const kpiSection = criarSection(
    "Performance Regional",
    "📊",
    "Evolução de cobertura e tópicos (março – maio 2026)"
  );
  kpiSection.appendChild(criarKPIGrid());
  container.appendChild(kpiSection);

  // SEÇÃO 2: Gráfico de Tendência
  const graficoSection = criarSection(
    "Intensidade de Cobertura por Macrorregião",
    "📈",
    "Como a densidade de notícias sobre desenvolvimento varia ao longo do tempo"
  );
  graficoSection.appendChild(criarGraficoLinhaPorRegiao());
  container.appendChild(graficoSection);

  // SEÇÃO 3: Comparativo
  const comparativoSection = criarSection(
    "Comparação Inter-Regiões (Maio 2026)",
    "🗺️",
    "Qual macrorregião tem mais tópicos ativos? Qual cresceu mais?"
  );
  comparativoSection.appendChild(criarComparativoRegioes());
  container.appendChild(comparativoSection);

  // SEÇÃO 4: Tópicos em Foco
  const topicosSection = criarSection(
    "Tópicos em Foco",
    "🎯",
    "Acompanhe os tópicos que mais crescem e quais emergem"
  );

  const topicosGrid = document.createElement("div");
  topicosGrid.style.cssText = `
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 12px;
  `;

  DADOS_TENDENCIAS.tendências_globais.forEach((t) => {
    const regiõesNames = t.regiões_afetadas.map(
      (r) => DADOS_TENDENCIAS.regiões[r]?.nome || r
    );
    topicosGrid.appendChild(
      criarTopicoCard(
        t.tópico,
        t.categoria,
        t.trajetória,
        t.variação_percentual,
        regiõesNames
      )
    );
  });

  topicosSection.appendChild(topicosGrid);
  container.appendChild(topicosSection);

  // SEÇÃO 5: Insights
  const insightsSection = criarSection("💡 Insights Principais", "");

  const insights = [
    {
      título: "Sertão Central lidera em crescimento",
      descrição:
        "Com +17% de intensidade, o Sertão Central é a região com maior dinâmica de desenvolvimento, impulsionado por agricultura inovadora e inovação.",
    },
    {
      título: "Economia Solidária emerge no Cariri",
      descrição:
        "Novo tema com +40% de menção, refletindo iniciativas locais de inclusão econômica. Oportunidade de aprofundar cobertura.",
    },
    {
      título: "Fortaleza consolida liderança tecnológica",
      descrição:
        "Lei de TICs permanece estável com cobertura consistente. Fortaleza/RMF é o único foco em transformação digital urbana.",
    },
  ];

  insights.forEach((insight) => {
    const card = document.createElement("div");
    card.style.cssText = `
      background: var(--panel-2);
      border-left: 4px solid var(--accent-2);
      border-radius: 6px;
      padding: 14px;
      margin-bottom: 12px;
    `;

    const título = document.createElement("strong");
    título.style.cssText = `
      color: var(--text);
      font-size: 14px;
    `;
    título.textContent = insight.título;
    card.appendChild(título);

    const desc = document.createElement("p");
    desc.style.cssText = `
      margin: 6px 0 0 0;
      font-size: 13px;
      color: var(--muted);
      line-height: 1.5;
    `;
    desc.textContent = insight.descrição;
    card.appendChild(desc);

    insightsSection.appendChild(card);
  });

  container.appendChild(insightsSection);

  // Footer
  const footer = document.createElement("p");
  footer.style.cssText = `
    text-align: center;
    color: var(--muted);
    font-size: 12px;
    margin-top: 32px;
    padding-top: 24px;
    border-top: 1px solid var(--line);
  `;
  footer.textContent =
    "Próxima atualização: 30 de setembro de 2026 • Dados: Firecrawl Deep Research (35+ fontes)";
  container.appendChild(footer);
}

export function destroyCharts() {
  charts.forEach((chart) => chart.destroy());
  charts.length = 0;
}
