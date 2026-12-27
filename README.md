# Portofolio Rahman - Punggs

## Cara online di Vercel
1. Upload semua isi folder ini ke repo GitHub.
2. Vercel > Add New > Project > pilih repo itu (Framework: Other) > Deploy.
3. Di project Vercel: tab Storage / Marketplace > pasang **Upstash Redis** (ada paket gratis) > Connect ke project.
4. Settings > Environment Variables > tambah `ADMIN_PASSWORD` = password admin kamu.
5. Deployments > Redeploy.
6. Dashboard: `domainku.com/admin`

Domain sendiri: Settings > Domains.

## Catatan
- Password jangan ditulis di kode atau di-upload ke GitHub.
- Salah password lebih dari 6 kali = diblok 15 menit.
- Semua domain project diatur dari /admin.
