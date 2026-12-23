# Website: Indonesian claim page (`/id`)

Date: 2026-12-23. Status: approved by the owner on 2026-12-23. Code: `apps/web`.
Extends `2026-11-17-web-landing-design.md` and changes one of its decisions: the site is no longer English only.

## Intent

Give the Indonesian marketing push (videos, creators, LinkedIn) one page to link to. It tells one story: from a
paper slip to an expense claim report. Reader: an employee or field worker in Indonesia, on an Android phone, who
claims fuel, meals, parking and travel. The page has one job: a tap on the Google Play badge.

## Approaches

- **A. Focused page at `/id` (chosen by the owner).** Short, and it matches the videos.
- B. Full translation of the English page. Consistent, but the claim story gets lost.
- C. Both. Possible later, if A brings installs.

## Goals

- The story reads in under a minute on a phone, with the Play badge near the top and again at the end.
- Every claim is true of the app as built (1.0.2).
- The page is marked as Indonesian for search engines and screen readers.

## Non-goals and anti-goals

- No translation of `/`, `/privacy` or `/terms`. Links to the legal pages say "(bahasa Inggris)".
- No analytics, cookies or third-party requests, as on the rest of the site.
- No founder name or face. No invented users, ratings or numbers.
- Never promise that an office accepts the report as proof: the PDF shows only small receipt thumbnails.
- Never promise "data tidak akan hilang": restore on an iPhone is not tested yet.

## Page and copy

Tone: "kamu", as in the Indonesian store screenshots.

1. **Hero.** H1 "Foto struk, laporan klaim siap." Lead "Toko, tanggal, dan total terbaca otomatis. Kamu tinggal
   memeriksa dan menyimpan. Gratis, tanpa akun, tanpa iklan." Play badge, "Segera hadir di App Store." Review screen.
2. **"Dari struk ke laporan, tiga langkah".**
   - "Foto struknya." Bensin, makan, parkir, atau hotel.
   - "Masukkan ke folder." Satu folder untuk satu perjalanan dinas.
   - "Ekspor." PDF untuk laporan, CSV untuk spreadsheet.
3. **"Paham struk Indonesia".** Struk tanpa "Rp" tetap dikenali sebagai rupiah. Kalau total sulit dibaca, aplikasi
   menandainya "Periksa ini".
4. **"Dinas ke luar negeri?"** Struk asing dikonversi ke rupiah dengan kurs tanggal pembelian. Folder screen.
5. **"Strukmu tetap di ponselmu".** Tersimpan terenkripsi di ponselmu, bukan di server kami. Aplikasi online untuk
   mengunduh kurs dan untuk tip. Di Android, Google ML Kit mengirim data diagnostik ke Google, bukan strukmu.
6. **Closing.** "Coba dengan struk terakhir di dompetmu." Play badge.

Page title: "Aplikasi scan struk untuk klaim pengeluaran, gratis". The owner reads all Indonesian copy before release.

## Screenshots

Use the Indonesian Android captures (`store/screenshots/raw/redmi/id`), because only Android is available now. Add an
Android frame to `PhoneShot`. Retake the folder screen as "Dinas Singapura" with work receipts (taxi, hotel, meals);
the current one is a holiday. The retake is for the website only: the approved store screenshots do not change.

Retake postponed on 2026-12-23: no Android phone was connected, and the capture script wipes the app on the phone. Until
then the page shows the holiday folder, and the section says "Dinas atau liburan".

## Technical calls (mine, open to correction)

- Two root layouts through route groups, so `/id` is served with `<html lang="id">` and an Indonesian header, skip link
  and footer. Existing URLs do not change.
- With two root layouts, the 404 page needs `global-not-found.tsx`, which is experimental in this Next.js version.
  Prove first that the static export still writes `404.html`. If it does not, keep one root layout and set `lang="id"`
  on the page content.
- A plain link in both footers connects "Bahasa Indonesia" and "English". No `hreflang`, because the two pages are
  not translations of each other. `/id` has its own canonical URL and is in the sitemap.
- The Play link on `/id` carries a campaign tag (`referrer=utm_source=website&utm_campaign=id-claim`, encoded), so Play
  Console can show installs from this page in total. It says which page was used, not who the visitor is.
- Existing components are reused. Any component with fixed English text takes its text from the page's content file.

## Done when

- `npm run check` passes, with `/id` added to the required pages, the sitemap and the tests.
- `/`, `/privacy`, `/terms` and the 404 page look the same as before, except for the new footer link.
- `/id` is checked in the browser at phone and desktop width, in light and dark.
- The owner has approved the page in a local preview. Only then is it pushed, because a push to `main` deploys it.
