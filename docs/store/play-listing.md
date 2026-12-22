# Google Play listing: My Expenses Book

Copy this into Play Console → Grow → Store presence → Main store listing. EN is the default listing. ID is a translation (Play Console → Translations → Add your own translation). ES (Spain) and PT-BR are translations too (added 2026-11-24), and so are DE and FR (added 2026-12-02).

- **App category:** Finance
- **Tags (pick up to 5 in Console):** Expense tracking, Receipt scanner, Productivity, Travel, Tax
- **Contact email:** halo@terhubung.app
- **Privacy policy URL:** https://meb.terhubung.app/privacy (same value as `PRIVACY_POLICY_URL` in `apps/mobile/src/about/links.ts`)

## What's new, version 1.0.2

Paste the whole block into Play Console → the release → Release notes (max 500 characters per language). The
App Store text is `releaseNotes` in `apps/mobile/store.config.json`; it has one more line, for a fix that
only iOS needed.

```
<en-US>
• Indonesian receipts without “Rp” are now recognized as rupiah.
• Pertamina fuel receipts: the total is the amount you paid, or is marked “Check this” if the print is hard to read.
• If a scan cuts off the side of a receipt, the total is marked “Check this”.
• A purchase time that couldn't be read stays empty instead of showing 00:00.
• Very long receipt? The app suggests scanning it in parts.
</en-US>
<id>
• Struk Indonesia tanpa “Rp” kini dikenali sebagai rupiah.
• Struk BBM Pertamina: total adalah jumlah yang Anda bayar, atau ditandai “Periksa ini” jika cetakannya sulit dibaca.
• Jika sisi struk terpotong saat dipindai, totalnya ditandai “Periksa ini”.
• Jam pembelian yang tidak terbaca kini dibiarkan kosong, bukan 00:00.
• Struk sangat panjang? Aplikasi menyarankan memindainya per bagian.
</id>
<es-ES>
• Los tickets de Indonesia sin «Rp» ahora se reconocen como rupias.
• Tickets de combustible de Pertamina: el total es lo que pagaste, o se marca con «Revisa esto» si cuesta leerlo.
• Si el escaneo corta un lado del ticket, el total se marca con «Revisa esto».
• Si no se puede leer la hora de compra, queda vacía en lugar de mostrar 00:00.
• ¿Ticket muy largo? La app sugiere escanearlo por partes.
</es-ES>
<pt-BR>
• Cupons da Indonésia sem “Rp” agora são reconhecidos como rupias.
• Cupons de combustível da Pertamina: o total é o valor pago, ou é marcado com “Confira” se a impressão for difícil de ler.
• Se o escaneamento cortar a lateral do cupom, o total é marcado com “Confira”.
• Se a hora da compra não puder ser lida, ela fica vazia em vez de mostrar 00:00.
• Cupom muito longo? O app sugere escanear em partes.
</pt-BR>
<de-DE>
• Indonesische Belege ohne „Rp“ werden jetzt als Rupiah erkannt.
• Pertamina-Tankbelege: Als Summe gilt der bezahlte Betrag, bei schlecht lesbarem Druck mit „Bitte prüfen“ markiert.
• Schneidet der Scan den Rand eines Belegs ab, wird die Summe mit „Bitte prüfen“ markiert.
• Eine nicht lesbare Uhrzeit bleibt jetzt leer, statt 00:00 anzuzeigen.
• Sehr langer Beleg? Die App schlägt vor, ihn in Abschnitten zu scannen.
</de-DE>
<fr-FR>
• Les reçus indonésiens sans « Rp » sont désormais reconnus en roupies.
• Reçus de carburant Pertamina : le total est le montant payé, ou est marqué « À vérifier » si l’impression est peu lisible.
• Si le scan coupe le côté d’un reçu, le total est marqué « À vérifier ».
• Une heure d’achat illisible reste vide au lieu d’afficher 00:00.
• Reçu très long ? L’app propose de le scanner en plusieurs parties.
</fr-FR>
```

## English (en-US)

**App name (≤30):** My Expenses Book

**Short description (≤80):** Scan receipts into searchable expenses. Private, offline, no account.

**Full description (≤4000):**

Scan a receipt and get a structured, searchable expense record. My Expenses Book reads the merchant, date, total, tax, currency and category for you, and you only confirm.

Everything stays on your phone. There's no account, no ads and no tracking. The database and images are encrypted, and you can lock the app with your fingerprint, face or device PIN.

• Scan multi-page receipts or import photos and screenshots
• On-device reading of totals, dates and currencies in many languages
• Multi-currency: foreign receipts are converted at the rate of the purchase date
• Folders for trips and projects, plus tax-year views with totals
• Fast full-text search across merchants, notes and receipt text
• Export CSV or a PDF report for expense claims and taxes
• Encrypted backup file you keep wherever you like, with restore and merge
• Works on phones, tablets and foldables

The app uses the network to download exchange-rate tables (a currency code and a date, never your data) and for the optional tip jar through Google Play. On-device text recognition uses Google ML Kit, which sends Google anonymous diagnostics (never your receipts).

## Bahasa Indonesia (id)

**Nama aplikasi:** My Expenses Book

**Deskripsi singkat:** Pindai struk jadi catatan pengeluaran. Privat, offline, tanpa akun.

**Deskripsi lengkap:**

Pindai struk dan dapatkan catatan pengeluaran yang rapi dan bisa dicari. My Expenses Book membaca nama toko, tanggal, total, pajak, mata uang, dan kategori secara otomatis, Anda tinggal mengonfirmasi.

Semuanya tetap di ponsel Anda. Tanpa akun, tanpa iklan, tanpa pelacakan. Database dan gambar dienkripsi, dan aplikasi bisa dikunci dengan sidik jari, wajah, atau PIN perangkat.

• Pindai struk beberapa halaman atau impor foto dan tangkapan layar
• Membaca total, tanggal, dan mata uang di perangkat, dalam banyak bahasa
• Multi mata uang: struk asing dikonversi dengan kurs tanggal pembelian
• Folder untuk perjalanan dan proyek, plus tampilan tahun pajak dengan total
• Pencarian cepat di nama toko, catatan, dan teks struk
• Ekspor CSV atau laporan PDF untuk klaim dan pajak
• File cadangan terenkripsi yang Anda simpan di mana saja, bisa dipulihkan atau digabung
• Berjalan di ponsel, tablet, dan perangkat lipat

Aplikasi memakai jaringan untuk mengunduh tabel kurs (kode mata uang dan tanggal, bukan data Anda) dan untuk kotak tip opsional lewat Google Play. Pengenalan teks di perangkat memakai Google ML Kit, yang mengirim data diagnostik anonim ke Google (bukan struk Anda).

## Español, España (es-ES)

**Nombre de la app:** My Expenses Book

**Descripción breve (≤80):** Escanea tickets y guarda tus gastos. Privado, sin conexión y sin cuenta.

**Descripción completa:**

Escanea un ticket y obtén un registro de gasto ordenado y fácil de buscar: el comercio, la fecha, el total, el IVA, la moneda y la categoría se leen solos, y tú solo confirmas.

Todo se queda en tu móvil. Sin cuenta, sin anuncios, sin rastreo. La base de datos y las imágenes van cifradas, y puedes bloquear la app con tu huella, tu cara o el PIN del dispositivo.

• Escanea tickets de varias páginas o importa fotos y capturas
• Lee totales, fechas y monedas en el propio dispositivo, en muchos idiomas
• Multimoneda: los tickets en otra moneda se convierten al cambio del día de la compra
• Carpetas para viajes y proyectos, y vista por año fiscal con totales
• Búsqueda rápida por comercio, notas y texto del ticket
• Exporta CSV o un informe PDF para notas de gastos y la declaración de la renta
• Copia de seguridad cifrada que guardas donde quieras, con restauración y fusión
• Funciona en móviles, tabletas y plegables

La app solo usa la red para descargar tablas de tipos de cambio (códigos de moneda y una fecha, nunca tus datos) y para la propina opcional a través de Google Play. El reconocimiento de texto en el dispositivo usa Google ML Kit, que envía a Google datos de diagnóstico anónimos (nunca tus tickets).

## Português, Brasil (pt-BR)

**Nome do app:** My Expenses Book

**Descrição curta (≤80):** Escaneie cupons e organize despesas. Privado, offline e sem conta.

**Descrição completa:**

Fotografe um cupom fiscal e tenha um registro de despesa organizado e fácil de buscar: estabelecimento, data, total, impostos, moeda e categoria são lidos para você, e você só confirma.

Tudo fica no seu celular. Sem conta, sem anúncios, sem rastreamento. O banco de dados e as imagens são criptografados, e você pode bloquear o app com sua digital, rosto ou PIN do aparelho.

• Escaneie cupons de várias páginas ou importe fotos e prints
• Leitura de totais, datas e moedas no próprio aparelho, em vários idiomas
• Várias moedas: cupons estrangeiros são convertidos pela cotação do dia da compra
• Pastas para viagens e projetos, e visão por ano fiscal com totais
• Busca rápida por estabelecimento, anotações e texto do cupom
• Exporte CSV ou um relatório em PDF para reembolso e imposto de renda
• Backup criptografado que você guarda onde quiser, com restauração e mesclagem
• Funciona em celulares, tablets e dobráveis

O app só usa a internet para baixar tabelas de câmbio (códigos de moeda e uma data, nunca seus dados) e para a gorjeta opcional pelo Google Play. O reconhecimento de texto no aparelho usa o Google ML Kit, que envia à Google dados de diagnóstico anônimos (nunca seus cupons).

## Deutsch, Deutschland (de-DE)

**App-Name:** My Expenses Book

**Kurzbeschreibung (≤80):** Belege scannen und als Ausgaben durchsuchen. Privat, offline, ohne Konto.

**Vollständige Beschreibung:**

Scannen Sie einen Beleg und erhalten Sie einen geordneten, durchsuchbaren Ausgabeneintrag. My Expenses Book liest Händler, Datum, Summe, MwSt., Währung und Kategorie für Sie aus, Sie bestätigen nur noch.

Alles bleibt auf Ihrem Smartphone. Kein Konto, keine Werbung, kein Tracking. Datenbank und Bilder sind verschlüsselt, und Sie können die App mit Fingerabdruck, Gesichtserkennung oder Geräte-PIN sperren.

• Mehrseitige Belege scannen oder Fotos und Screenshots importieren
• Summen, Daten und Währungen werden direkt auf dem Gerät erkannt, in vielen Sprachen
• Mehrere Währungen: Belege in Fremdwährung werden zum Kurs des Kaufdatums umgerechnet
• Ordner für Reisen und Projekte, dazu Ansichten nach Steuerjahr mit Summen
• Schnelle Volltextsuche in Händlern, Notizen und Belegtext
• Export als CSV oder PDF-Bericht für Spesenabrechnung und Steuererklärung
• Verschlüsselte Backup-Datei, die Sie aufbewahren, wo Sie möchten, mit Wiederherstellen und Zusammenführen
• Läuft auf Smartphones, Tablets und Foldables

Die App nutzt das Netzwerk, um Wechselkurstabellen zu laden (ein Währungscode und ein Datum, nie Ihre Daten), und für das freiwillige Trinkgeldglas über Google Play. Die Texterkennung auf dem Gerät nutzt Google ML Kit, das anonyme Diagnosedaten an Google sendet (nie Ihre Belege).

## Français, France (fr-FR)

**Nom de l'app :** My Expenses Book

**Description courte (≤80) :** Scannez vos reçus et retrouvez vos dépenses. Privé, hors ligne, sans compte.

**Description complète :**

Scannez un reçu et obtenez une dépense structurée, facile à retrouver. My Expenses Book lit pour vous le commerçant, la date, le total, la TVA, la devise et la catégorie : il ne vous reste qu’à confirmer.

Tout reste sur votre téléphone. Pas de compte, pas de publicité, aucun pistage. La base de données et les images sont chiffrées, et vous pouvez verrouiller l’app avec votre empreinte digitale, votre visage ou le code PIN de l’appareil.

• Scannez des reçus de plusieurs pages ou importez photos et captures d’écran
• Lecture sur l’appareil des totaux, dates et devises dans de nombreuses langues
• Multidevise : les reçus en devise étrangère sont convertis au taux du jour de l’achat
• Dossiers pour vos voyages et projets, et vues par année fiscale avec totaux
• Recherche rapide en texte intégral parmi les commerçants, les notes et le texte des reçus
• Export CSV ou rapport PDF pour vos notes de frais et vos impôts
• Fichier de sauvegarde chiffré, à conserver où vous voulez, avec restauration et fusion
• Fonctionne sur téléphones, tablettes et appareils pliables

L’app utilise le réseau pour télécharger les tables de taux de change (un code de devise et une date, jamais vos données) et pour les pourboires facultatifs via Google Play. La reconnaissance de texte sur l’appareil utilise Google ML Kit, qui envoie à Google des diagnostics anonymes (jamais vos reçus).
