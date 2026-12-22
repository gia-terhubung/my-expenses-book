# App Review reply: Guideline 2.1 Information Needed (2026-12-11)

Apple asked for a screen recording on a physical device plus seven answers (submission
6e1506e6-04c3-415d-8a23-38e98792bf34). The text below goes in two places: the reply in App Store Connect,
and the Notes field of App Review Information (it stays under the 4,000-character limit).

## Screen recording (record on a real iPhone with the latest iOS, build 1.0.1 (2) from TestFlight)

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

## Text (paste as the reply, and into Notes; under App Review's 4000-character limit)

```
Thank you for the review.

1. Screen recording
Attached: a recording from a physical iPhone 12 Pro on the latest iOS, build 1.0.1 (2), from a fresh install. It shows launch, onboarding, scanning a paper receipt, the review screen, saving, the receipt photo, search, stats, folders, PDF export, encrypted backup and the tip jar purchase sheet. It plays at 2x speed. Contact names and the Apple ID on system sheets are covered for privacy.

2. Purpose and audience
My Expenses Book is a private receipt scanner and expense log for adults: freelancers, small-business owners, employees who file expense claims, and people who track spending for taxes or trips. The user scans a receipt, the app reads merchant, date, total, tax, currency and category on the device, and the user confirms. Receipts become a searchable, encrypted record with totals, tax-year views, folders and CSV/PDF export. No account, no ads, no tracking.

3. Setup and main features
No login, account or sample file is needed. Finish the short first-run setup and tour, then:
- Scan: tap + > Scan receipt, or Import from Photos. Check the fields and tap Save.
- Home: receipts by month with totals; tap one to see its photo.
- Search: merchants, notes and receipt text.
- Stats: spending by category and month.
- Folders: group receipts for trips or projects.
- Settings: CSV/PDF export, encrypted backup and restore, optional app lock, recurring-expense reminders (local notifications), optional Tip jar.

4. External services
- Exchange rates: public currency tables from cdn.jsdelivr.net (fawazahmed0 currency-api, CC0). A request holds only a currency code and a date.
- Apple StoreKit for the optional tips.
- On-device Apple frameworks: VisionKit scanner, Vision text recognition, and Apple Foundation Models where available. No receipt data leaves the device.
No backend, authentication service, analytics or third-party AI.

5. Regional differences
None. The app is in English, Indonesian, Spanish, Portuguese (Brazil), German and French. Where Apple Intelligence is unavailable, the app uses its own on-device rules and every feature still works.

6. Regulated industry
Not a financial service. It does not move money, connect to banks, give advice, or handle payments, loans or investments. It is a personal record-keeping tool.

7. In-App Purchase
Three optional consumable tips in Settings > Tip jar: Espresso, Black coffee, Cappuccino. A tip is a voluntary thank-you. It unlocks nothing; every feature is free.
```
