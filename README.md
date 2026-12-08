# Sistem Administrasi SMP Negeri 2 Mijen

Aplikasi web responsif React + Vite + Supabase, dengan tampilan biru-putih yang mengikuti referensi screenshot. Modul awal mencakup dashboard, data siswa, pembayaran OSIS/LKS/SPI/tabungan, nilai, laporan Excel/PDF, dan manajemen akun.

## Fitur dalam paket ini
- Login menggunakan **username dan password** (pengguna tidak perlu mengetik email).
- Dashboard dan navigasi responsif untuk HP/komputer.
- Peran akun: Super Admin, Admin, Guru, Bendahara.
- Admin dapat membuat akun Guru dan Bendahara dari menu **Akun Pengguna**; Super Admin juga dapat membuat Admin.
- Guru dibatasi ke satu kelas yang ditugaskan.
- Daftar kelas: 7A, 7B, 7C, 8A, 8B, 8C, 8D, 8E, 9A, 9B, 9C, 9D.
- Data siswa dapat diimpor massal melalui JSON; pembayaran dan nilai dicatat per transaksi/per siswa.
- Rekap dapat diunduh dalam Excel dan PDF.

## 1. Persiapan Supabase
1. Buka proyek Supabase: `https://qlxerxjjhihlvmestckx.supabase.co`.
2. Buka **SQL Editor** lalu jalankan seluruh isi `supabase/schema.sql`.
3. Buka **Authentication > Users > Add user** dan buat akun pertama dengan email internal `admin@akun.smp2mijen.sch.id`, password kuat, serta aktifkan konfirmasi email / set user confirmed jika opsi tersedia. Email ini hanya identitas teknis Supabase; admin masuk ke aplikasi dengan username `admin`.
4. Salin UUID user yang baru dibuat.
5. Jalankan SQL berikut di SQL Editor (ganti UUID):

```sql
insert into public.profiles(id, school_id, full_name, role, username, is_super_admin)
select 'GANTI-DENGAN-UUID-USER', id, 'Administrator SMP Negeri 2 Mijen', 'admin', 'admin', true
from public.schools where name = 'SMP Negeri 2 Mijen';
```

> Jika sudah ada akun admin dari instalasi lama, gunakan UUID akun itu dan perbarui profilnya: set `username='admin'`, `role='admin'`, `is_super_admin=true`.

## 2. Konfigurasi lokal Windows
1. Pasang Node.js versi LTS.
2. Ekstrak ZIP ini ke folder, misalnya `C:\smp2-mijen`.
3. Salin `.env.example` menjadi `.env.local`.
4. Isi `.env.local`:

```env
VITE_SUPABASE_URL=https://qlxerxjjhihlvmestckx.supabase.co
VITE_SUPABASE_ANON_KEY=ISI_PUBLISHABLE_KEY_ATAU_ANON_KEY_ANDA
```

5. Buka Command Prompt/Terminal di folder proyek, lalu jalankan:

```bash
npm install
npm run dev
```

6. Buka alamat lokal yang ditampilkan (umumnya `http://localhost:5173`). Login dengan username `admin` dan password yang dibuat pada langkah Supabase.

## 3. Aktifkan fitur membuat akun dari dashboard
Edge Function membuat akun secara aman di server. **Jangan pernah menaruh `service_role` key di `.env.local`, kode React, atau Vercel frontend.**

Pasang Supabase CLI, lalu jalankan:

```bash
supabase login
supabase link --project-ref qlxerxjjhihlvmestckx
supabase secrets set SUPABASE_URL=https://qlxerxjjhihlvmestckx.supabase.co SUPABASE_ANON_KEY=ISI_ANON_KEY SUPABASE_SERVICE_ROLE_KEY=ISI_SERVICE_ROLE_KEY
supabase functions deploy create-user
```

Setelah fungsi berhasil di-deploy, login sebagai Super Admin dan buka menu **Akun Pengguna**. Isi nama, username, password awal (minimal 8 karakter), peran, dan kelas untuk guru. Username unik dan tidak memakai email. Pengguna login dengan username yang dibuat.

## 4. Deploy ke Vercel
1. Push folder proyek ke repository GitHub.
2. Import repository ke Vercel dengan preset Vite.
3. Tambahkan environment variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di Vercel.
4. Deploy. Edge Function tetap di-deploy melalui Supabase CLI seperti langkah 3.

## Catatan tahap pengembangan
Paket ini merupakan fondasi aplikasi/MVP, bukan sistem produksi yang sudah diaudit. Import massal saat ini menerima JSON (belum upload langsung file Excel); input nilai massal berbentuk grid spreadsheet masih perlu dikembangkan. Manajemen akun pada tahap ini membuat dan menampilkan akun; fitur edit/nonaktif/reset password perlu tahap lanjutan. Pengaturan tagihan otomatis, kuitansi, audit log transaksi, dan backup terjadwal juga belum disertakan. Uji dahulu dengan data contoh sebelum memasukkan data siswa sebenarnya.

Paket gratis Supabase dan Vercel memiliki batas kuota, jeda proyek, dan ketentuan yang dapat berubah. Tidak ada jaminan pemakaian gratis tanpa batas.
