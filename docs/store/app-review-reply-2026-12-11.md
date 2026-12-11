# App Review reply: Guideline 2.1 Information Needed (2026-12-11)

Apple asked for a screen recording on a physical device plus seven answers (submission
6e1506e6-04c3-415d-8a23-38e98792bf34). The text below goes in two places: the reply in App Store Connect,
and the Notes field of App Review Information (it stays under the 4,000-character limit).

## Screen recording (record on a real iPhone with the latest iOS, build 1.0.0 (1) from TestFlight)

Delete the app first so the recording starts from a fresh install. Start Control Center screen recording,
then, in about 2 to 3 minutes:

1. Launch the app from the Home Screen. Go through the first-run setup (language, home currency, tax year, pay day, app lock) and the tour.
2. Tap Scan. Scan a real paper receipt with the document scanner. Show the review screen with the fields
   read on the device (merchant, date, total, tax, currency, category), then Save.
3. Import a receipt photo from Photos (the second capture path).
4. Home list with the month total. Open the saved receipt and pinch the photo.
5. Search for the merchant name.
6. Stats.
7. Folders: create a trip folder and add the receipt.
8. Export: CSV or PDF report, show the share sheet, cancel.
9. Settings: Backup (create an encrypted backup file, cancel at the save dialog), App lock toggle.
10. Settings > Tip jar: show the three tips with prices, tap one to show the Apple purchase sheet
    (sandbox account), then cancel or buy. Show that nothing in the app changes.

Attach the video to the reply. If it is too large, trim it or lower the resolution in Photos.

## Text (paste as the reply, and into Notes)

```
Thank you for the review. 1. A screen recording from a physical iPhone running the latest iOS is attached. It starts at launch and shows the full flow: onboarding, scanning a receipt, the review screen, search, stats, folders, export, backup and the tip jar.

2. Purpose and audience
My Expenses Book is a private receipt scanner and expense log for adults: freelancers, small-business owners, employees who file expense claims, and people who track spending for taxes or trips. It solves the paper-receipt problem: the user scans a receipt, the app reads the merchant, date, total, tax, currency and category on the device, and the user confirms. Receipts become a searchable, encrypted record with totals, tax-year views, trip folders and CSV/PDF export. Everything stays on the device: no account, no ads, no tracking.

3. Setup and main features
No login, account or sample file is needed. Launch the app, finish the short first-run setup (language, home currency, tax year, pay day, optional app lock) and the short tour, then:
- Scan: tap Scan and photograph any paper receipt (or tap Import to pick a receipt photo or screenshot from Photos). Confirm the fields on the review screen and tap Save.
- Home: receipts by month with totals. Tap a receipt to see it and its photo.
- Search: full-text search over merchants, notes and receipt text.
- Stats: spending by category and month.
- Folders: group receipts for trips or projects.
- Settings: export CSV or PDF, encrypted backup and restore, optional app lock (Face ID or passcode), recurring-expense reminders (local notifications), and the optional Tip jar.

4. External services
- Exchange rates: currency tables downloaded from cdn.jsdelivr.net (open-source fawazahmed0 currency-api, CC0). The request holds only a currency code and a date.
- Apple StoreKit: the optional tips.
- Apple frameworks on the device: VisionKit document scanner, Vision text recognition, and Apple Foundation Models (Apple Intelligence) to read receipt fields when available. These run on the device; no receipt data leaves it.
There is no backend server, no authentication service, no analytics and no third-party AI service.

5. Regional differences
The app works the same in every region. It is available in English, Indonesian, Spanish, Portuguese (Brazil), German and French. Field reading with Apple Intelligence is used only on devices and regions where Apple makes it available; elsewhere the app uses its own on-device rules, and every feature still works.

6. Regulated industry
The app is not a financial service. It does not move money, connect to banks, give financial advice, or handle payments, loans or investments. It is a personal record-keeping tool. It contains no protected third-party material; the exchange-rate data is public domain (CC0).

7. In-App Purchase
Three optional consumable tips in Settings > Tip jar: Espresso, Black coffee and Cappuccino. A tip is a voluntary thank-you to the developer. It unlocks nothing; every feature is free with or without a tip.
```
