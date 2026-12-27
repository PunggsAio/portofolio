const { redis, isAdmin } = require('./_lib');
const text = (v, max) => String(v ?? '').trim().slice(0, max);
const link = v => /^https?:\/\//i.test(v) ? v.slice(0, 500) : '';
const image = v => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 700000 ? v : link(String(v || ''));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const raw = await redis('GET', 'porto');
      return res.json(raw ? JSON.parse(raw) : {});
    }
    if (req.method !== 'POST') return res.status(405).json({});
    if (!isAdmin(req)) return res.status(401).json({ error: 'Sesi habis, login lagi' });
    const b = req.body || {};
    const data = {
      about: text(b.about, 600),
      photo: image(b.photo),
      banner: image(b.banner),
      projects: (Array.isArray(b.projects) ? b.projects : []).slice(0, 50)
        .map(p => ({ domain: text(p.domain, 100), desc: text(p.desc, 200) }))
        .filter(p => p.domain)
    };
    await redis('SET', 'porto', JSON.stringify(data));
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
};
