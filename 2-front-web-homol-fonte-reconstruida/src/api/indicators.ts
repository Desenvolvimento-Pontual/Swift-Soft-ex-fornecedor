import api from 'utils/axios';

export type InvestingNewsItem = {
  id?: string;
  title?: string;
  description?: string;
  link?: string;
  source?: string;
  publishedAt?: string;
  [key: string]: any;
};

export type InvestingAsset = {
  id?: string;
  name?: string;
  symbol?: string;
  code?: string;
  link?: string;
  last?: number; // último
  price?: number; // compat
  open?: number; // abertura
  high?: number; // máxima
  low?: number; // mínima
  change?: number; // variação absoluta
  changePct?: number; // variação percentual
  changePercent?: number; // compat
  currency?: string;
  updatedAt?: string;
  time?: string;
  volume?: number | string;
  [key: string]: any;
};

export type InvestingSummary = {
  news: InvestingNewsItem[];
  assets: InvestingAsset[];
  current?: {
    source?: string;
    scrapedAt?: string;
    assets: InvestingAsset[];
  } | null;
};

// Normaliza um item de notícia vindo do backend (link, título, imagem, etc.)
export function normalizeInvestingNewsItem(raw: any): InvestingNewsItem {
  if (!raw || typeof raw !== 'object') return {};
  const link =
    raw.link ??
    raw.url ??
    raw.href ??
    raw.articleUrl ??
    raw.sourceUrl ??
    raw.linkUrl;
  const title = raw.title ?? raw.titulo ?? raw.headline ?? raw.name ?? '';
  const description =
    raw.description ?? raw.desc ?? raw.summary ?? raw.excerpt ?? raw.body ?? '';
  const image =
    raw.image ??
    raw.imageUrl ??
    raw.thumbnail ??
    raw.thumb ??
    raw.urlToImage ??
    raw.img ??
    raw.photo;
  return {
    ...raw,
    id: raw.id ?? raw.slug,
    title,
    description,
    link: typeof link === 'string' ? link : undefined,
    source: raw.source ?? raw.fonte ?? raw.author,
    publishedAt: raw.publishedAt ?? raw.published ?? raw.date ?? raw.createdAt,
    ...(image && { image })
  };
}

// Normaliza um ativo vindo do backend (incluindo link da página do site, se existir)
export function normalizeInvestingAsset(raw: any): InvestingAsset {
  if (!raw || typeof raw !== 'object') return raw as InvestingAsset;
  const parseLocaleNumber = (val: any): number | undefined => {
    if (val == null) return undefined;
    if (typeof val === 'number') return Number.isFinite(val) ? val : undefined;
    if (typeof val !== 'string') return undefined;
    const s = val.trim();
    if (!s) return undefined;
    // remove símbolos comuns e normaliza vírgula decimal
    const cleaned = s
      .replace(/[()]/g, '')
      .replace(/%/g, '')
      .replace(/\s+/g, '')
      .replace(/\./g, '')
      .replace(',', '.');
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : undefined;
  };

  const normalizePercent = (val: any): number | undefined => {
    const n = parseLocaleNumber(val);
    if (n == null) return undefined;
    // Se vier como fração (0.032), converte para percentual (3.2).
    // Mantém valores já em percentual (3.2, 80, etc.)
    const abs = Math.abs(n);
    if (abs > 0 && abs < 1) return n * 100;
    // Heurística: alguns feeds retornam percent * 100 (ex.: 232 => 2.32).
    // Para variações diárias de mercado, valores >= 100% quase sempre indicam escala errada.
    if (abs >= 100 && abs <= 10000) return n / 100;
    return n;
  };

  const link =
    raw.link ??
    raw.url ??
    raw.href ??
    raw.assetUrl ??
    raw.sourceUrl ??
    raw.linkUrl;
  const code = raw.code ?? raw.symbol ?? raw.codigo ?? raw.ticker;
  const name = raw.name ?? raw.nome ?? raw.title;

  // Links fixos para alguns ativos específicos quando o backend não enviar
  let finalLink = typeof link === 'string' ? link : undefined;
  const lowerCode = String(code || '').toLowerCase();
  const lowerName = String(name || '').toLowerCase();

  // Methanex
  if (
    !finalLink &&
    (lowerCode === 'methanex' ||
      lowerCode === 'meoh' ||
      lowerName.includes('methanex'))
  ) {
    finalLink = 'https://br.investing.com/equities/methanex?cid=16603';
  }

  // Se o backend trouxer histórico (ex.: raw.history ou raw.historico),
  // tentamos usar o último ponto para preencher os campos atuais.
  const history: any[] =
    (Array.isArray(raw.history) && raw.history) ||
    (Array.isArray(raw.historico) && raw.historico) ||
    (Array.isArray(raw.priceHistory) && raw.priceHistory) ||
    [];

  const lastPoint: any = history.length ? history[history.length - 1] : undefined;

  const base: InvestingAsset = {
    ...(raw as InvestingAsset),
    name,
    code,
    symbol: raw.symbol ?? raw.sigla ?? code,
    link: finalLink
  };

  const withSnapshot: InvestingAsset = {
    ...base,
    last:
      base.last ??
      raw.last ??
      lastPoint?.last ??
      lastPoint?.price ??
      raw.price ??
      raw.ultimo,
    open:
      base.open ??
      raw.open ??
      lastPoint?.open ??
      raw.abertura,
    high:
      base.high ??
      raw.high ??
      lastPoint?.high ??
      lastPoint?.max ??
      raw.max ??
      raw.maxima,
    low:
      base.low ??
      raw.low ??
      lastPoint?.low ??
      lastPoint?.min ??
      raw.min ??
      raw.minima,
    change:
      base.change ??
      raw.change ??
      lastPoint?.change ??
      raw.variacao,
    changePct:
      base.changePct ??
      normalizePercent(raw.changePercent) ??
      normalizePercent(raw.variacaoPercentual) ??
      normalizePercent(raw.changePct) ??
      normalizePercent(lastPoint?.changePercent) ??
      normalizePercent(lastPoint?.changePct),
    volume:
      base.volume ??
      raw.volume ??
      lastPoint?.volume ??
      raw.vol,
    time:
      base.time ??
      raw.time ??
      lastPoint?.time ??
      lastPoint?.at ??
      lastPoint?.date ??
      raw.updatedAt ??
      raw.hora ??
      raw.updated_at
  };

  // Correções específicas de código/símbolo para alguns ativos
  const normalizedName = lowerName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const fixed: InvestingAsset = { ...withSnapshot };

  // Óleo de aquecimento futuros -> NYF
  if (
    normalizedName.includes('oleo de aquecimento futuros') ||
    normalizedName.includes('oleo de aquecimento')
  ) {
    fixed.symbol = 'NYF';
  }

  // Gasolina Reformulada RBOB Futuros -> GPR
  if (
    normalizedName.includes('gasolina reformulada rbob futuros') ||
    normalizedName.includes('gasolina rbob')
  ) {
    fixed.symbol = 'GPR';
  }

  // Petróleo Brent Futuros -> LCO
  if (
    normalizedName.includes('petroleo brent futuros') ||
    normalizedName.includes('petroleo brent')
  ) {
    fixed.symbol = 'LCO';
  }

  // Petróleo WTI Futuros -> CL
  if (
    normalizedName.includes('petroleo wti futuros') ||
    normalizedName.includes('petroleo wti')
  ) {
    fixed.symbol = 'CL';
  }

  // Óleo de Soja Chicago Futuros -> ZL
  if (
    normalizedName.includes('oleo de soja chicago futuros') ||
    normalizedName.includes('oleo de soja chicago')
  ) {
    fixed.symbol = 'ZL';
  }

  return fixed;
}

// Lista completa (notícias + ativos)
export async function fetchInvestingSummary(): Promise<InvestingSummary> {
  const { data } = await api.get<any>('/webscraping/investing', {
    params: { _ts: Date.now() },
    headers: { 'Cache-Control': 'no-cache' }
  });
  const rawNews = (data && (data.news ?? data.noticias)) || [];
  const rawAssets = (data && (data.assets ?? data.ativos)) || [];
  const rawCurrent = data && (data.current ?? null);

  const news: InvestingNewsItem[] = Array.isArray(rawNews)
    ? rawNews.map(normalizeInvestingNewsItem)
    : [];
  const assets: InvestingAsset[] = Array.isArray(rawAssets)
    ? (rawAssets as any[]).map(normalizeInvestingAsset)
    : [];

  let current: InvestingSummary['current'] = null;
  if (rawCurrent && Array.isArray(rawCurrent.assets)) {
    current = {
      source: rawCurrent.source,
      scrapedAt: rawCurrent.scrapedAt,
      assets: (rawCurrent.assets as any[]).map(normalizeInvestingAsset)
    };
  }

  return { news, assets, current };
}

// Somente notícias da home (opcionalmente com limit)
export async function listInvestingNews(limit?: number): Promise<InvestingNewsItem[]> {
  const { data } = await api.get<any>('/webscraping/investing/news', {
    params: { ...(limit ? { limit } : {}), _ts: Date.now() },
    headers: { 'Cache-Control': 'no-cache' }
  });
  const raw = data && (data.news ?? data.noticias ?? data);
  return Array.isArray(raw) ? (raw as InvestingNewsItem[]) : [];
}

// Tabela de todos os ativos
export async function listInvestingAssets(): Promise<InvestingAsset[]> {
  const { data } = await api.get<any>('/webscraping/investing/assets', {
    params: { _ts: Date.now() },
    headers: { 'Cache-Control': 'no-cache' }
  });
  const raw = data && (data.assets ?? data.ativos ?? data);
  return Array.isArray(raw) ? (raw as InvestingAsset[]) : [];
}

// Um ativo específico
export async function getInvestingAsset(id: string): Promise<InvestingAsset | null> {
  if (!id) return null;
  const { data } = await api.get<any>(`/webscraping/investing/assets/${encodeURIComponent(id)}`, {
    params: { _ts: Date.now() },
    headers: { 'Cache-Control': 'no-cache' }
  });
  // se o backend devolver um objeto direto, apenas retornamos; se vier { data: {...} }, tentamos extrair
  const payload = (data && (data.data ?? data.asset ?? data.ativo)) || data;
  return (payload ?? null) as InvestingAsset | null;
}

