This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Formulir usulan topik (Cloudflare Pages Function + D1)

Formulir mengirim ke `/api/cfs` (`functions/api/cfs.ts`), yang menyimpan usulan ke tabel `cfs_submissions` di D1.

### Setup produksi (sekali saja)

1. Di dashboard Cloudflare, buat database D1, misalnya `jumat-ai`. Jalankan isi `migrations/0001_cfs_submissions.sql` di tab **Console**.
2. Di proyek Pages, buka **Settings > Bindings**, tambahkan D1 database dengan nama variabel `DB`.
3. Buat widget Turnstile untuk `jumat.ai.id`, lalu isi **kedua** variabel berikut di proyek Pages:
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: site key, dibaca saat build.
   - `TURNSTILE_SECRET_KEY`: secret key, simpan sebagai secret.
4. Pastikan **Root directory** proyek Pages adalah `portal-mvp` (folder `functions/` harus berada tepat di dalamnya), lalu push ke GitHub atau jalankan **Retry deployment**. Variabel dan binding baru hanya berlaku pada deployment berikutnya.

Bila hanya secret yang terisi, semua kiriman ditolak. Bila hanya site key yang terisi, server tidak memverifikasi apa pun.

### Melihat usulan

Jalankan di Console D1:

```sql
SELECT * FROM cfs_submissions WHERE status = 'pending' ORDER BY created_at DESC;
```

### Uji lokal

`npm run dev` tidak menjalankan Function. Gunakan:

```bash
npm run build
npx wrangler pages dev out --d1 DB=cfs-local
```

Tanpa tabel di database lokal, pengiriman akan dibalas error 500.
