import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// Mapa-base sem necessidade de token: tiles vetoriais do demotiles do MapLibre.
// Em produção, trocar por um estilo próprio ou provedor com chave (ver plano).
const BASE_STYLE = "https://demotiles.maplibre.org/style.json";

interface MunNome { id: number; nome: string; }

export async function initMap(): Promise<maplibregl.Map> {
  const map = new maplibregl.Map({
    container: "map",
    style: BASE_STYLE,
    center: [-39.6, -5.2], // centro aproximado do Ceará
    zoom: 6,
    attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  const [geojson, nomesRaw] = await Promise.all([
    fetch("/data/ceara-municipios.geojson").then((r) => r.json()),
    fetch("/data/municipios-nomes.json").then((r) => r.json() as Promise<MunNome[]>),
  ]);

  // Mapa código IBGE -> nome do município
  const nomePorCodigo = new Map<string, string>(
    nomesRaw.map((m) => [String(m.id), m.nome]),
  );
  for (const f of geojson.features) {
    const cod = String(f.properties?.codarea ?? "");
    f.properties = { ...f.properties, nome: nomePorCodigo.get(cod) ?? cod };
  }

  await new Promise<void>((resolve) => map.on("load", () => resolve()));

  // generateId garante feature.id estável para usar feature-state (hover)
  map.addSource("municipios", { type: "geojson", data: geojson, generateId: true });

  map.addLayer({
    id: "mun-fill",
    type: "fill",
    source: "municipios",
    paint: {
      "fill-color": [
        "case",
        ["boolean", ["feature-state", "hover"], false],
        "#2dd4bf",
        "#1f3a5f",
      ],
      "fill-opacity": 0.55,
    },
  });
  map.addLayer({
    id: "mun-line",
    type: "line",
    source: "municipios",
    paint: { "line-color": "#5b7aa8", "line-width": 0.5 },
  });

  // Interação de hover com feature-state
  let hoveredId: number | string | undefined;
  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false });

  map.on("mousemove", "mun-fill", (e) => {
    if (!e.features?.length) return;
    const f = e.features[0];
    if (hoveredId !== undefined) {
      map.setFeatureState({ source: "municipios", id: hoveredId }, { hover: false });
    }
    hoveredId = f.id;
    if (hoveredId !== undefined) {
      map.setFeatureState({ source: "municipios", id: hoveredId }, { hover: true });
    }
    map.getCanvas().style.cursor = "pointer";
    popup.setLngLat(e.lngLat).setText(String(f.properties?.nome ?? "")).addTo(map);
  });

  map.on("mouseleave", "mun-fill", () => {
    if (hoveredId !== undefined) {
      map.setFeatureState({ source: "municipios", id: hoveredId }, { hover: false });
    }
    hoveredId = undefined;
    map.getCanvas().style.cursor = "";
    popup.remove();
  });

  map.on("click", "mun-fill", (e) => {
    if (!e.features?.length) return;
    map.flyTo({ center: e.lngLat, zoom: 8.5, speed: 0.8 });
  });

  return map;
}
