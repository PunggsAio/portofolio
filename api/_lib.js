const crypto = require('crypto');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  if (!URL_ || !TOKEN) throw new Error('Database belum disambungkan');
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
