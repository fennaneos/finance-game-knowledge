// src/lib/symbols.js

export const STOCK_META = {
  AAPL:  { name: 'Apple',                domain: 'apple.com' },
  MSFT:  { name: 'Microsoft',            domain: 'microsoft.com' },
  NVDA:  { name: 'NVIDIA',               domain: 'nvidia.com' },
  AMZN:  { name: 'Amazon',               domain: 'amazon.com' },
  META:  { name: 'Meta',                 domain: 'meta.com' },
  TSLA:  { name: 'Tesla',                domain: 'tesla.com' },
  GOOG:  { name: 'Alphabet Class C',     domain: 'google.com' },
  GOOGL: { name: 'Alphabet Class A',     domain: 'google.com' },
  NFLX:  { name: 'Netflix',              domain: 'netflix.com' },
  AMD:   { name: 'AMD',                  domain: 'amd.com' },
  INTC:  { name: 'Intel',                domain: 'intel.com' },
  ORCL:  { name: 'Oracle',               domain: 'oracle.com' },
  IBM:   { name: 'IBM',                  domain: 'ibm.com' },
  JPM:   { name: 'JPMorgan Chase',       domain: 'jpmorganchase.com' },
  BAC:   { name: 'Bank of America',      domain: 'bankofamerica.com' },
  WMT:   { name: 'Walmart',              domain: 'walmart.com' },
  TSM:   { name: 'TSMC',                 domain: 'tsmc.com' },
  BRK_B: { name: 'Berkshire Hathaway B', domain: 'berkshirehathaway.com' },
}

export const CRYPTO_META = {
  BTCUSD: { name: 'Bitcoin / USD', slug: 'btc' },
  ETHUSD: { name: 'Ethereum / USD', slug: 'eth' },
  SOLUSD: { name: 'Solana / USD',   slug: 'sol' },
  DOGEUSD:{ name: 'Dogecoin / USD', slug: 'doge' },
}

export const STOCK_LIST  = Object.keys(STOCK_META)
export const CRYPTO_LIST = Object.keys(CRYPTO_META)
export const ALL_SYMBOLS = [...STOCK_LIST, ...CRYPTO_LIST]

// normalize e.g. BRK.B -> BRK_B for internal keys
const norm = (s) => s.replace('.', '_')

export function getSymbolMeta(symbol) {
  const key = norm(symbol)
  if (STOCK_META[key]) return { type: 'stock', symbol: key, name: STOCK_META[key].name, domain: STOCK_META[key].domain }
  if (CRYPTO_META[key]) return { type: 'crypto', symbol: key, name: CRYPTO_META[key].name, slug: CRYPTO_META[key].slug }
  return { type: 'unknown', symbol: key, name: key }
}

// Simple search across ticker and company/asset name
export function searchSymbols(query, scope = 'all') {
  const q = (query || '').trim().toLowerCase()
  const pool = scope === 'stocks' ? STOCK_LIST
             : scope === 'crypto' ? CRYPTO_LIST
             : ALL_SYMBOLS
  if (!q) return pool
  return pool.filter(sym => {
    const m = getSymbolMeta(sym)
    return sym.toLowerCase().includes(q) || (m.name || '').toLowerCase().includes(q)
  })
}
