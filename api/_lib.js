const crypto = require('crypto');
// Vercel kadang menambah awalan di nama variabel (mis. STORAGE_KV_REST_API_URL)
const env = (...ends) => {
  for (const end of ends) {
    const k = Object.keys(process.env).find(n => n.endsWith(end) && process.env[n]);
    if (k) return process.env[k];
  }
};
const URL_ = env('KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL');
const TOKEN = env('KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN');
const TCP = env('REDIS_URL', 'KV_URL');
let client;

async function redis(...cmd) {
  if (!URL_ || !TOKEN) {
    if (!TCP) throw new Error('Database belum disambungkan');
    if (!client) {
      const c = require('redis').createClient({ url: TCP, socket: { connectTimeout: 5000, reconnectStrategy: false } });
      c.on('error', () => { client = undefined; });
      client = c.connect().then(() => c).catch(e => { client = undefined; throw e; });
    }
    return (await client).sendCommand(cmd.map(String));
  }
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const sign = v => crypto.createHmac('sha256', process.env.ADMIN_PASSWORD).update(v).digest('hex');
const same = (a, b) => {
  const h = s => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};
const makeToken = () => { const exp = String(Date.now() + 8 * 3600e3); return `${exp}.${sign(exp)}`; };
const isAdmin = req => {
  const [exp, mac] = String(req.cookies?.sesi || '').split('.');
  return !!(process.env.ADMIN_PASSWORD && mac && Number(exp) > Date.now() && same(mac, sign(exp)));
};

module.exports = { redis, same, makeToken, isAdmin };
