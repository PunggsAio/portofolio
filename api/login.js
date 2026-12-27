const { redis, same, makeToken, isAdmin } = require('./_lib');
const cookie = (v, age) => `sesi=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.status(isAdmin(req) ? 200 : 401).json({});
    if (req.method === 'DELETE') { res.setHeader('Set-Cookie', cookie('', 0)); return res.json({}); }
    if (req.method !== 'POST') return res.status(405).json({});
    if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD belum diisi di Vercel' });

    const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0];
    const key = `gagal:${ip}`;
    const n = await redis('INCR', key);
    if (n === 1) await redis('EXPIRE', key, 900);
    if (n > 6) return res.status(429).json({ error: 'Kebanyakan coba. Tunggu 15 menit.' });

    if (!same(req.body?.password || '', process.env.ADMIN_PASSWORD)) return res.status(401).json({ error: 'Password salah' });
    await redis('DEL', key);
    res.setHeader('Set-Cookie', cookie(makeToken(), 8 * 3600));
    res.json({});
  } catch (e) { res.status(500).json({ error: e.message }); }
};
