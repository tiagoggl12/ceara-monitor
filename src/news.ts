// Busca e renderiza o feed de notícias do G1 Ceará.
// Em dev: passa pelo proxy do Vite (/rss/g1-ce) para evitar CORS.
// Em prod: trocar por uma serverless function que faz o fetch server-side.

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
}

const FEED_URL = "/rss/g1-ce";
const MAX_ITEMS = 12;

function parseRss(xml: string): NewsItem[] {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) return [];
  return Array.from(doc.querySelectorAll("item"))
    .slice(0, MAX_ITEMS)
    .map((item) => ({
      title: item.querySelector("title")?.textContent?.trim() ?? "(sem título)",
      link: item.querySelector("link")?.textContent?.trim() ?? "#",
      pubDate: item.querySelector("pubDate")?.textContent?.trim() ?? "",
    }));
}

function formatDate(raw: string): string {
  if (!raw) return "";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return d.toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
  });
}

export async function loadNews(): Promise<void> {
  const list = document.getElementById("news-list");
  if (!list) return;
  try {
    const res = await fetch(FEED_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = parseRss(await res.text());
    if (!items.length) {
      list.innerHTML = '<li class="error">Nenhuma notícia encontrada.</li>';
      return;
    }
    list.innerHTML = "";
    for (const it of items) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = it.link;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = it.title;
      const time = document.createElement("time");
      time.textContent = formatDate(it.pubDate);
      a.appendChild(time);
      li.appendChild(a);
      list.appendChild(li);
    }
  } catch (err) {
    list.innerHTML = `<li class="error">Falha ao carregar notícias (${
      err instanceof Error ? err.message : "erro"
    }).</li>`;
  }
}
