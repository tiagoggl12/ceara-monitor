// Camada de Inteligência Regional — Tópicos de notícias por macrorregião
// Dados coletados via Firecrawl (thorough research — 35+ fontes)

interface Topico {
  titulo: string;
  categoria: string;
  subtopicos: string[];
  fontes: string[];
  icone?: string;
}

interface Regiao {
  id: string;
  nome: string;
  municipios_principais: string[];
  topicos: Topico[];
  cor?: string;
}

interface RegionalIntelligence {
  metadata: {
    titulo: string;
    data: string;
    total_fontes: number;
  };
  macrorregios: Regiao[];
  temas_transversais: Array<{
    tema: string;
    impacto_geral: string;
  }>;
}

const CORES_REGIAO: Record<string, string> = {
  "fortaleza-rmf": "#FF6B6B",
  "litoral-norte": "#4ECDC4",
  "litoral-sul": "#45B7D1",
  "sertao-central": "#F9C74F",
  "vale-jaguaribe": "#90BE6D",
  "cariri": "#A8DADC",
};

async function loadRegionalData(): Promise<RegionalIntelligence | null> {
  try {
    const res = await fetch("/data_regional_news.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("Erro ao carregar dados regionais:", err);
    return null;
  }
}

function getIconForCategoria(categoria: string): string {
  const iconMap: Record<string, string> = {
    "Tecnologia & Inovação": "🔬",
    "Infraestrutura & Logística": "🏗️",
    "Economia & Emprego": "💼",
    "Turismo & Lazer": "🏖️",
    "Economia & Cultura": "🎭",
    "Agricultura & Inovação": "🌾",
    "Agricultura & Exportação": "📦",
    "Recursos Naturais & Clima": "🌍",
    "Recursos Hídricos & Infraestrutura": "💧",
    "Planejamento Estratégico": "📋",
    "Inclusão Social & Cooperativismo": "🤝",
    "Educação & Ciência": "🎓",
    "Turismo & Patrimônio": "🏛️",
    "Educação & Inclusão Social": "📚",
    "Política & Governança": "🏛️",
  };
  return iconMap[categoria] || "📌";
}

function createRegiaoCard(regiao: Regiao): HTMLElement {
  const card = document.createElement("div");
  card.className = "regiao-card";
  card.style.borderLeftColor = CORES_REGIAO[regiao.id] || "#999";

  const header = document.createElement("h3");
  header.textContent = regiao.nome;
  header.style.color = CORES_REGIAO[regiao.id] || "#333";
  card.appendChild(header);

  const municipios = document.createElement("p");
  municipios.className = "municipios";
  municipios.textContent = `🏘️ ${regiao.municipios_principais.join(", ")}`;
  municipios.style.fontSize = "0.85rem";
  municipios.style.color = "#666";
  municipios.style.marginBottom = "12px";
  card.appendChild(municipios);

  const topicosDiv = document.createElement("div");
  topicosDiv.className = "topicos";

  for (const topico of regiao.topicos) {
    const topicoEl = document.createElement("div");
    topicoEl.className = "topico-item";
    topicoEl.style.marginBottom = "10px";
    topicoEl.style.paddingBottom = "10px";
    topicoEl.style.borderBottom = "1px solid #eee";

    const topicoTitle = document.createElement("div");
    topicoTitle.className = "topico-title";
    topicoTitle.innerHTML = `
      <strong>${getIconForCategoria(topico.categoria)} ${topico.titulo}</strong>
      <span style="font-size: 0.75rem; color: #999; margin-left: 8px;">${topico.categoria}</span>
    `;
    topicoEl.appendChild(topicoTitle);

    if (topico.subtopicos && topico.subtopicos.length > 0) {
      const subtopicosEl = document.createElement("ul");
      subtopicosEl.style.fontSize = "0.85rem";
      subtopicosEl.style.margin = "6px 0 6px 16px";
      subtopicosEl.style.color = "#555";
      for (const sub of topico.subtopicos) {
        const li = document.createElement("li");
        li.textContent = sub;
        subtopicosEl.appendChild(li);
      }
      topicoEl.appendChild(subtopicosEl);
    }

    if (topico.fontes && topico.fontes.length > 0) {
      const fontesEl = document.createElement("div");
      fontesEl.style.fontSize = "0.75rem";
      fontesEl.style.color = "#0099cc";
      fontesEl.style.marginTop = "4px";
      fontesEl.innerHTML = `📖 ${topico.fontes.length} fonte(s)`;
      topicoEl.appendChild(fontesEl);
    }

    topicosDiv.appendChild(topicoEl);
  }

  card.appendChild(topicosDiv);
  return card;
}

function createTemasTransversaisCard(temas: Array<{
  tema: string;
  impacto_geral: string;
}>): HTMLElement {
  const card = document.createElement("div");
  card.className = "regiao-card";
  card.style.borderLeftColor = "#9D4EDD";

  const header = document.createElement("h3");
  header.textContent = "🌐 Temas Transversais (Todo o Estado)";
  header.style.color = "#9D4EDD";
  card.appendChild(header);

  for (const tema of temas) {
    const temaEl = document.createElement("div");
    temaEl.style.marginBottom = "12px";
    temaEl.style.paddingBottom = "12px";
    temaEl.style.borderBottom = "1px solid #eee";

    const temaTitle = document.createElement("strong");
    temaTitle.textContent = tema.tema;
    temaTitle.style.color = "#333";
    temaEl.appendChild(temaTitle);

    const impact = document.createElement("p");
    impact.textContent = tema.impacto_geral;
    impact.style.fontSize = "0.9rem";
    impact.style.color = "#666";
    impact.style.margin = "4px 0 0 0";
    temaEl.appendChild(impact);

    card.appendChild(temaEl);
  }

  return card;
}

function createMetadataCard(metadata: {
  titulo: string;
  data: string;
  total_fontes: number;
}): HTMLElement {
  const card = document.createElement("div");
  card.className = "metadata-card";
  card.style.backgroundColor = "#f5f5f5";
  card.style.padding = "12px";
  card.style.borderRadius = "6px";
  card.style.marginBottom = "16px";
  card.style.fontSize = "0.85rem";
  card.style.color = "#666";

  card.innerHTML = `
    <p style="margin: 0 0 6px 0;">
      <strong>📊 ${metadata.titulo}</strong><br>
      🗓️ Data: ${new Date(metadata.data).toLocaleDateString("pt-BR")}<br>
      📚 Total de fontes: ${metadata.total_fontes}
    </p>
  `;

  return card;
}

export async function loadRegionalIntelligence(): Promise<void> {
  const container = document.getElementById("regional-intelligence-container");
  if (!container) return;

  const data = await loadRegionalData();
  if (!data) {
    container.innerHTML =
      '<div class="error">Falha ao carregar inteligência regional.</div>';
    return;
  }

  // Limpar container
  container.innerHTML = "";

  // Metadata
  container.appendChild(createMetadataCard(data.metadata));

  // Regiões
  const regioesSection = document.createElement("div");
  regioesSection.className = "regioes-grid";
  regioesSection.style.display = "grid";
  regioesSection.style.gridTemplateColumns =
    "repeat(auto-fit, minmax(400px, 1fr))";
  regioesSection.style.gap = "16px";
  regioesSection.style.marginBottom = "24px";

  for (const regiao of data.macrorregios) {
    regioesSection.appendChild(createRegiaoCard(regiao));
  }
  container.appendChild(regioesSection);

  // Temas transversais
  if (data.temas_transversais && data.temas_transversais.length > 0) {
    container.appendChild(createTemasTransversaisCard(data.temas_transversais));
  }

  // Footer
  const footer = document.createElement("p");
  footer.style.fontSize = "0.8rem";
  footer.style.color = "#999";
  footer.style.marginTop = "24px";
  footer.style.textAlign = "center";
  footer.innerHTML = `
    <em>Levantamento realizado via Firecrawl (thorough research).<br>
    Próxima atualização: 30 de setembro de 2026</em>
  `;
  container.appendChild(footer);
}
