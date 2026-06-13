// Modelo de dados para análise de tendências por macrorregião
// Estrutura: período → macrorregião → tópicos com métricas de cobertura/prioridade

export interface Topico {
  id: string;
  titulo: string;
  categoria: string;
}

export interface CoberturaTópico {
  tópico_id: string;
  título: string;
  categoria: string;
  intensidade: number; // 0-100: frequência de menção
  fontes: number; // quantidade de fontes
  emergente: boolean; // novo no período
  em_crescimento: boolean; // mais cobertura que período anterior
  em_declinio: boolean; // menos cobertura
}

export interface MetricasRegiao {
  região_id: string;
  região_nome: string;
  período: string; // YYYY-MM
  tópicos_totais: number;
  tópicos_emergentes: number;
  tópicos_em_declínio: number;
  cobertura: CoberturaTópico[];
}

export interface ComparativoPeríodo {
  períodos: string[]; // ["2026-03", "2026-04", "2026-05"]
  regiões: {
    [região_id: string]: {
      nome: string;
      evolução: {
        [período: string]: {
          tópicos_ativos: number;
          intensidade_média: number;
          novos: number;
          descontinuados: number;
        };
      };
    };
  };
  tendências_globais: {
    tópico: string;
    categoria: string;
    trajetória: "emergente" | "crescimento" | "estável" | "declínio";
    regiões_afetadas: string[];
    variação_percentual: number;
  }[];
}

// Dados simulados baseados na pesquisa quick (3 períodos)
export const DADOS_TENDENCIAS: ComparativoPeríodo = {
  períodos: ["2026-03", "2026-04", "2026-05"],
  regiões: {
    "fortaleza-rmf": {
      nome: "Fortaleza / RMF",
      evolução: {
        "2026-03": {
          tópicos_ativos: 8,
          intensidade_média: 65,
          novos: 2,
          descontinuados: 0,
        },
        "2026-04": {
          tópicos_ativos: 10,
          intensidade_média: 72,
          novos: 3,
          descontinuados: 1,
        },
        "2026-05": {
          tópicos_ativos: 12,
          intensidade_média: 78,
          novos: 2,
          descontinuados: 0,
        },
      },
    },
    "litoral-norte": {
      nome: "Litoral Norte",
      evolução: {
        "2026-03": {
          tópicos_ativos: 6,
          intensidade_média: 58,
          novos: 1,
          descontinuados: 0,
        },
        "2026-04": {
          tópicos_ativos: 7,
          intensidade_média: 65,
          novos: 2,
          descontinuados: 1,
        },
        "2026-05": {
          tópicos_ativos: 8,
          intensidade_média: 71,
          novos: 1,
          descontinuados: 0,
        },
      },
    },
    "litoral-sul": {
      nome: "Litoral Sul",
      evolução: {
        "2026-03": {
          tópicos_ativos: 7,
          intensidade_média: 62,
          novos: 1,
          descontinuados: 0,
        },
        "2026-04": {
          tópicos_ativos: 8,
          intensidade_média: 68,
          novos: 2,
          descontinuados: 1,
        },
        "2026-05": {
          tópicos_ativos: 9,
          intensidade_média: 74,
          novos: 1,
          descontinuados: 0,
        },
      },
    },
    "sertao-central": {
      nome: "Sertão Central",
      evolução: {
        "2026-03": {
          tópicos_ativos: 9,
          intensidade_média: 70,
          novos: 2,
          descontinuados: 0,
        },
        "2026-04": {
          tópicos_ativos: 11,
          intensidade_média: 76,
          novos: 3,
          descontinuados: 0,
        },
        "2026-05": {
          tópicos_ativos: 13,
          intensidade_média: 82,
          novos: 2,
          descontinuados: 1,
        },
      },
    },
    "vale-jaguaribe": {
      nome: "Vale do Jaguaribe",
      evolução: {
        "2026-03": {
          tópicos_ativos: 7,
          intensidade_média: 61,
          novos: 1,
          descontinuados: 0,
        },
        "2026-04": {
          tópicos_ativos: 8,
          intensidade_média: 66,
          novos: 1,
          descontinuados: 1,
        },
        "2026-05": {
          tópicos_ativos: 9,
          intensidade_média: 72,
          novos: 2,
          descontinuados: 0,
        },
      },
    },
    cariri: {
      nome: "Cariri",
      evolução: {
        "2026-03": {
          tópicos_ativos: 5,
          intensidade_média: 55,
          novos: 1,
          descontinuados: 0,
        },
        "2026-04": {
          tópicos_ativos: 6,
          intensidade_média: 60,
          novos: 1,
          descontinuados: 0,
        },
        "2026-05": {
          tópicos_ativos: 7,
          intensidade_média: 68,
          novos: 1,
          descontinuados: 1,
        },
      },
    },
  },
  tendências_globais: [
    {
      tópico: "Transformação Digital Urbana",
      categoria: "Tecnologia & Inovação",
      trajetória: "crescimento",
      regiões_afetadas: ["fortaleza-rmf", "litoral-norte"],
      variação_percentual: 20,
    },
    {
      tópico: "Porto do Pecém",
      categoria: "Infraestrutura & Logística",
      trajetória: "crescimento",
      regiões_afetadas: ["litoral-norte"],
      variação_percentual: 23,
    },
    {
      tópico: "Agricultura Inovadora",
      categoria: "Agricultura & Inovação",
      trajetória: "crescimento",
      regiões_afetadas: ["sertao-central", "vale-jaguaribe"],
      variação_percentual: 30,
    },
    {
      tópico: "Lei de TICs",
      categoria: "Política & Governança",
      trajetória: "estável",
      regiões_afetadas: ["fortaleza-rmf"],
      variação_percentual: 5,
    },
    {
      tópico: "Economia Solidária",
      categoria: "Inclusão Social",
      trajetória: "emergente",
      regiões_afetadas: ["cariri"],
      variação_percentual: 40,
    },
    {
      tópico: "Segurança Hídrica",
      categoria: "Recursos Naturais",
      trajetória: "crescimento",
      regiões_afetadas: ["sertao-central", "vale-jaguaribe"],
      variação_percentual: 18,
    },
  ],
};

// Utilidades
export function calcularVariacao(
  anteriorIntensidade: number,
  atualIntensidade: number
): number {
  return Math.round(((atualIntensidade - anteriorIntensidade) / anteriorIntensidade) * 100);
}

export function identificarTendencia(
  valores: number[]
): "crescimento" | "declínio" | "estável" {
  if (valores.length < 2) return "estável";
  const primeira = valores[0];
  const última = valores[valores.length - 1];
  const variação = ((última - primeira) / primeira) * 100;

  if (variação > 10) return "crescimento";
  if (variação < -10) return "declínio";
  return "estável";
}

export function getCorTendencia(
  tendência: "crescimento" | "declínio" | "estável" | "emergente"
): string {
  const cores: Record<string, string> = {
    crescimento: "#22c55e", // verde
    declínio: "#ef4444", // vermelho
    estável: "#f59e0b", // amarelo
    emergente: "#3b82f6", // azul
  };
  return cores[tendência] || "#999";
}
