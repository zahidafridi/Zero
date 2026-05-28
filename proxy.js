export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { endpoint, ...params } = req.query;
  if (!endpoint) return res.status(400).json({ error: 'Missing endpoint parameter' });

  const ALLOWED = ['klines', 'ticker/24hr'];
  if (!ALLOWED.includes(endpoint)) return res.status(403).json({ error: 'Endpoint not allowed' });

  try {
    const query = new URLSearchParams(params).toString();
    const binanceUrl = `https://api.binance.com/api/v3/${endpoint}${query ? '?' + query : ''}`;
    const binanceRes = await fetch(binanceUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
    });
    if (!binanceRes.ok) {
      const text = await binanceRes.text();
      return res.status(binanceRes.status).json({ error: `Binance error: ${text}` });
    }
    const data = await binanceRes.json();
    res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=5');
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch from Binance', detail: err.message });
  }
}
