# For You, Kiana 💌

Animasi web 3D romantis buat Kiana:

1. **Amplop lucu** muncul duluan, goyang-goyang manis.
2. Klik amplopnya → **surat keluar** bertuliskan *For You, Kiana*.
3. **2 detik kemudian bunga warna-warni** mekar memenuhi layar.
4. Lalu **galaksi 3D** muncul: tiap planet punya pesan manis buat Kiana (klik planetnya!).
5. Ada **mini game** lucu juga: tangkap 10 bintang cinta pakai UFO 🛸

## Jalanin lokal

Butuh server kecil (module JS nggak bisa dibuka langsung dari file://):

```bash
cd for-kiana
python3 -m http.server 8000
```

Buka http://localhost:8000

## Musik

- Default: musik kotak-kotak kecil (melodi asli, dibuat pakai Web Audio).
- Mau pakai lagu sendiri? Taruh file-nya sebagai **`song.mp3`** di folder ini (sebelah `index.html`), lalu sesuaikan `CHORUS_AT` di `main.js` (detik mulai bagian reff).
- Catatan: lagu seperti *10,000 Hours* itu berhak cipta, jadi file lagunya nggak dibundel di sini. Pakai file yang kamu punya sendiri ya.

## Mini game

Tombol **🕹️ Mini Game** muncul setelah masuk galaksi. Gerakkan UFO (mouse / jari), tangkap 10 bintang cinta → pesan menang untuk Kiana.

## Deploy ke GitHub Pages

1. Push folder ini ke repo GitHub.
2. Settings → Pages → Source: *Deploy from a branch* → branch `main`, folder `/ (root)`.
3. Link-nya jadi `https://<username>.github.io/<nama-repo>/`.
