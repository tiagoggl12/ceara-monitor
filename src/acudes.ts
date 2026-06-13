import type maplibregl from "maplibre-gl";
import { Popup } from "maplibre-gl";
import type { Feature, FeatureCollection } from "geojson";

// Camada de açudes — FONTE OFICIAL: ANA / SNIRH, SAR (Sistema de Acompanhamento
// de Reservatórios), módulo "Nordeste e Semiárido". Dados abertos, sem credencial.
//
// FeatureServer oficial (do catálogo da ANA), camada 1 = reservatórios monitorados
// (geometria de ponto, lat/long reais):
//   https://www.snirh.gov.br/arcgis/rest/services/IG/SAR/FeatureServer/1/query
// Usamos f=json (formato esri) e convertemos para GeoJSON — não depende de
// suporte a f=geojson no servidor. Em dev passa pelo proxy /api/sar
// (vite.config.ts); em produção, trocar por uma serverless function.
const SAR = "/api/sar";

// Atributos do SAR (camada de reservatórios).
interface SarAttrs {
  SAR_NM: string;            // nome do reservatório
  SAR_NM_MUNICIPIO: string;  // município
  SAR_PC_VOLUME: number | null; // % do volume
  SAR_QT_CAPACIDADE: number | null; // capacidade (hm³)
  SAR_VO_ULTIMA: number | null;     // volume atual (hm³)
}
interface EsriFeature {
  attributes: SarAttrs;
  geometry?: { x: number; y: number };
}
interface EsriResponse {
  features?: EsriFeature[];
  error?: { message?: string };
}

// Escala de cor por % do volume — do crítico (vermelho) ao sangrando (ciano).
const COLOR_STEPS: [number, string][] = [
  [0, "#ef4444"],
  [30, "#f59e0b"],
  [50, "#eab308"],
  [70, "#84cc16"],
  [90, "#22d3ee"],
];

function corPorPct(pct: number | null): string {
  if (pct == null) return "#64748b";
  let cor = COLOR_STEPS[0][1];
  for (const [limite, c] of COLOR_STEPS) if (pct >= limite) cor = c;
  return cor;
}

async function fetchCeara(): Promise<EsriFeature[]> {
  const params = new URLSearchParams({
    where: "SAR_SG_UF='CE'",
    outFields: "SAR_NM,SAR_NM_MUNICIPIO,SAR_PC_VOLUME,SAR_QT_CAPACIDADE,SAR_VO_ULTIMA",
    returnGeometry: "true",
    outSR: "4326",
    f: "json",
  });
  const r = await fetch(`${SAR}?${params.toString()}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const data = (await r.json()) as EsriResponse;
  if (data.error) throw new Error(data.error.message || "erro ArcGIS");
  return data.features ?? [];
}

function toGeoJSON(feats: EsriFeature[]): FeatureCollection {
  const features: Feature[] = [];
  for (const f of feats) {
    if (!f.geometry || f.geometry.x == null || f.geometry.y == null) continue;
    const a = f.attributes;
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [f.geometry.x, f.geometry.y] },
      properties: {
        nome: a.SAR_NM,
        municipio: a.SAR_NM_MUNICIPIO ?? "",
        pct: a.SAR_PC_VOLUME ?? -1,
        cor: corPorPct(a.SAR_PC_VOLUME),
        capacidade: a.SAR_QT_CAPACIDADE ?? 0,
      },
    });
  }
  return { type: "FeatureCollection", features };
}

interface Resumo {
  total: number;
  volumeTotalPct: number;
  sangrando: number;
  a90: number;
  a70: number;
  a30: number;
  b30: number;
}

function resumir(feats: EsriFeature[]): Resumo {
  let somaVol = 0, somaCap = 0;
  const r: Resumo = { total: 0, volumeTotalPct: 0, sangrando: 0, a90: 0, a70: 0, a30: 0, b30: 0 };
  for (const f of feats) {
    const a = f.attributes;
    r.total++;
    if (a.SAR_VO_ULTIMA != null) somaVol += a.SAR_VO_ULTIMA;
    if (a.SAR_QT_CAPACIDADE != null) somaCap += a.SAR_QT_CAPACIDADE;
    const pc = a.SAR_PC_VOLUME ?? 0;
    if (pc >= 100) r.sangrando++;
    else if (pc >= 90) r.a90++;
    else if (pc >= 70) r.a70++;
    else if (pc >= 30) r.a30++;
    else r.b30++;
  }
  r.volumeTotalPct = somaCap > 0 ? (somaVol / somaCap) * 100 : 0;
  return r;
}

function renderResumo(r: Resumo): void {
  const el = document.getElementById("acudes-resumo");
  if (!el) return;
  el.innerHTML = `
    <div class="vol-big"><span>${r.volumeTotalPct.toFixed(1)}%</span><small>volume total · ${r.total} açudes monitorados</small></div>
    <ul class="acude-stats">
      <li><b class="c-sang">${r.sangrando}</b> sangrando</li>
      <li><b class="c-alto">${r.a90}</b> 90–100%</li>
      <li><b class="c-bom">${r.a70}</b> 70–90%</li>
      <li><b class="c-medio">${r.a30}</b> 30–70%</li>
      <li><b class="c-baixo">${r.b30}</b> abaixo de 30%</li>
    </ul>
    <p class="muted">Fonte: ANA/SNIRH – SAR (Nordeste e Semiárido)</p>`;
}

function drawLayer(map: maplibregl.Map, geojson: FeatureCollection): void {
  map.addSource("acudes", { type: "geojson", data: geojson });
  map.addLayer({
    id: "acudes-circ",
    type: "circle",
    source: "acudes",
    paint: {
      "circle-radius": [
        "interpolate", ["linear"], ["zoom"],
        5, ["interpolate", ["linear"], ["get", "capacidade"], 0, 3, 5000, 9],
        9, ["interpolate", ["linear"], ["get", "capacidade"], 0, 5, 5000, 22],
      ],
      "circle-color": ["get", "cor"],
      "circle-opacity": 0.85,
      "circle-stroke-width": 1,
      "circle-stroke-color": "#0b1320",
    },
  });

  const popup = new Popup({ closeButton: false, closeOnClick: false, offset: 10 });
  map.on("mouseenter", "acudes-circ", () => (map.getCanvas().style.cursor = "pointer"));
  map.on("mouseleave", "acudes-circ", () => {
    map.getCanvas().style.cursor = "";
    popup.remove();
  });
  map.on("mousemove", "acudes-circ", (e) => {
    const f = e.features?.[0];
    if (!f) return;
    const p = f.properties as Record<string, string>;
    const pct = Number(p.pct);
    const geom = f.geometry as { type: string; coordinates: [number, number] };
    popup
      .setLngLat(geom.coordinates)
      .setHTML(
        `<strong>${p.nome}</strong><br>` +
          `<span style="color:${p.cor}">${pct < 0 ? "s/ dado" : pct.toFixed(1) + "%"}</span> · ${p.municipio}`,
      )
      .addTo(map);
  });
}

export async function addAcudes(map: maplibregl.Map): Promise<void> {
  const card = document.getElementById("acudes-resumo");
  try {
    const feats = await fetchCeara();
    renderResumo(resumir(feats));
    drawLayer(map, toGeoJSON(feats));
  } catch (err) {
    if (card) {
      card.innerHTML = `<p class="error">Falha ao carregar açudes (${
        err instanceof Error ? err.message : "erro"
      }).</p>`;
    }
  }
}
