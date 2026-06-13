import "./style.css";
import { initMap } from "./map";
import { loadNews } from "./news";
import { addAcudes } from "./acudes";
import { loadRegionalIntelligence } from "./regional-intelligence";
import { loadTrendsDashboardV2 } from "./trends-dashboard-v2";

initMap()
  .then((map) => addAcudes(map))
  .catch((e) => console.error("Erro ao iniciar o mapa:", e));

loadNews();
loadRegionalIntelligence();
loadTrendsDashboardV2();

// Gerenciador de abas
const tabMap = document.getElementById("tab-map") as HTMLButtonElement;
const tabInteligencia = document.getElementById(
  "tab-inteligencia"
) as HTMLButtonElement;
const tabTendencias = document.getElementById("tab-tendencias") as HTMLButtonElement;
const mapWrap = document.getElementById("map");
const mapLegend = document.getElementById("map-legend");
const regionalContainer = document.getElementById(
  "regional-intelligence-container"
);
const trendsContainer = document.getElementById(
  "trends-dashboard-container"
);

function mostrarAba(tab: string) {
  if (!mapWrap || !regionalContainer || !trendsContainer || !mapLegend) return;

  // Esconder tudo
  mapWrap.style.display = "none";
  (mapLegend as HTMLElement).style.display = "none";
  regionalContainer.style.display = "none";
  trendsContainer.style.display = "none";

  // Resetar cores de abas
  [tabMap, tabInteligencia, tabTendencias].forEach((t) => {
    if (t) {
      t.style.color = "#999";
      t.style.borderBottomColor = "transparent";
    }
  });

  // Mostrar aba selecionada
  switch (tab) {
    case "map":
      mapWrap.style.display = "block";
      (mapLegend as HTMLElement).style.display = "block";
      if (tabMap) {
        tabMap.style.color = "#0066cc";
        tabMap.style.borderBottomColor = "#0066cc";
      }
      break;
    case "inteligencia":
      regionalContainer.style.display = "block";
      if (tabInteligencia) {
        tabInteligencia.style.color = "#0066cc";
        tabInteligencia.style.borderBottomColor = "#0066cc";
      }
      break;
    case "tendencias":
      trendsContainer.style.display = "block";
      if (tabTendencias) {
        tabTendencias.style.color = "#0066cc";
        tabTendencias.style.borderBottomColor = "#0066cc";
      }
      break;
  }
}

// Event listeners
if (tabMap) tabMap.addEventListener("click", () => mostrarAba("map"));
if (tabInteligencia)
  tabInteligencia.addEventListener("click", () => mostrarAba("inteligencia"));
if (tabTendencias)
  tabTendencias.addEventListener("click", () => mostrarAba("tendencias"));
