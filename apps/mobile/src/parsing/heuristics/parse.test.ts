import { toMinor } from "@/money/money";

import { parseHeuristic } from "./index";

const hints = { homeCurrency: "IDR", today: new Date(2026, 10, 5) };
const idr = (v: string) => toMinor(v, "IDR");

describe("parseHeuristic", () => {
  it("prefers Total Transaksi over Nominal and Biaya Admin", () => {
    const r = parseHeuristic(
      [
        "Transfer Berhasil!",
        "02 Nov 2026 • 10:15:02 WIB",
        "Nominal Transfer  Rp 750.000",
        "Metode Transfer  BI Fast",
        "Biaya Admin  Rp 2.500",
        "Total Transaksi  Rp 752.500",
      ],
      hints,
    );
    expect(r.totalMinor).toBe(idr("752500"));
    expect(r.currency).toBe("IDR");
    expect(r.purchasedDate).toBe("2026-11-02");
    expect(r.purchasedTime).toBe("10:15");
    expect(r.source).toBe("heuristic");
  });

  it("reads the time printed at the start of the line under the date", () => {
    const r = parseHeuristic(
      ["NUSANTARA", "2026-11-04  Kasir: Baju Be", "11:59:53  ibu rina", "Total  Rp 1.675.325"],
      hints,
    );
    expect(r.purchasedDate).toBe("2026-11-04");
    expect(r.purchasedTime).toBe("11:59");
  });

  it("does not read a decimal amount under the date as a time", () => {
    const r = parseHeuristic(["CAFE", "2026-11-04  Meja 2", "11.50  Kopi", "Total  Rp 23.000"], hints);
    expect(r.purchasedTime).toBeNull();
  });

  it("an itemised sale paid by transfer is not a transfer receipt", () => {
    const r = parseHeuristic(
      [
        "NUSANTARA",
        "2026-11-04  Kasir: Baju Be",
        "Pre Order Oblong pendek M",
        "4x Rp 51.000  Rp 204.000",
        "DTF (A5)",
        "24 x Rp 7.500  Rp 180.000",
        "Total  Rp 384.000",
        "Transfer  Rp 384.000",
        "BCA SYARIAH 0123456789",
      ],
      hints,
    );
    expect(r.categoryId).not.toBe("default:transfer");
    expect(r.merchant).toBe("NUSANTARA");
  });

  it("skips subtotal and discount", () => {
    const r = parseHeuristic(
      [
        "INDOMARET CABANG MERDEKA",
        "JL. MERDEKA NO. 7",
        "03.10.26-18:05/4.5.0/T101-22222/KASIR/01",
        "ROTI TAWAR  2  8000  16,000",
        "SUSU UHT  2  8000  16,000",
        "SUBTOTAL : 32.000",
        "DISKON :  (8,000)",
        "TOTAL BELANJA : 24.000",
        "KEMBALI : 26.000",
        "PPN  : DPP= 27,665 PPN= 3,320",
      ],
      hints,
    );
    expect(r.totalMinor).toBe(idr("24000"));
    expect(r.taxMinor).toBe(idr("3320"));
    expect(r.purchasedDate).toBe("2026-10-03");
    expect(r.categoryId).toBe("default:groceries");
  });

  it("returns nulls for non-receipt text", () => {
    const r = parseHeuristic(
      ["Daftar belanja minggu ini", "- beli 3 kursi lipat", "- telepon tukang listrik", "Jangan lupa!"],
      hints,
    );
    expect(r).toEqual({
      merchant: null,
      purchasedDate: null,
      purchasedTime: null,
      currency: "IDR",
      totalMinor: null,
      taxMinor: null,
      categoryId: null,
      refNo: null,
      confidence: { merchant: 0, date: 0, total: 0, tax: 0, currency: 0, category: 0 },
      source: "heuristic",
    });
  });

  it("extracts waybill ref", () => {
    const r = parseHeuristic(
      ["SICEPAT EXPRESS", "KX4401928374", "Penerima: BUDI", "TOTAL ONGKIR", "IDR 18,000", "Tgl: 04-11-2026"],
      hints,
    );
    expect(r.refNo).toBe("KX4401928374");
    expect(r.totalMinor).toBe(idr("18000"));
    expect(r.purchasedDate).toBe("2026-11-04");
  });

  it("classifies BI Fast as transfer", () => {
    const r = parseHeuristic(
      ["Transaksi Sukses", "3 Nov 2026, 09:12 WIB", "BI Fast", "Nominal  Rp150.000", "No. Referensi  ABC1234567"],
      hints,
    );
    expect(r.categoryId).toBe("default:transfer");
    expect(r.totalMinor).toBe(idr("150000"));
    expect(r.refNo).toBe("ABC1234567");
  });

  it("ignores digits inside dates and times when falling back", () => {
    const r = parseHeuristic(["Jam 13.41", "27 Sep 2026", "Rp 5.000"], hints);
    expect(r.totalMinor).toBe(idr("5000"));
    expect(r.confidence.total).toBe(0.3);
  });

  it("swaps an ambiguous numeric date that would land in the future", () => {
    const r = parseHeuristic(["Date: 11/10/2026", "TOTAL $14.80"], hints);
    expect(r.purchasedDate).toBe("2026-10-11");
  });

  it("never picks a negative keyword amount as total", () => {
    const r = parseHeuristic(["TOKO MAJU", "04 Nov 2026", "TOTAL REFUND -Rp 50.000"], hints);
    expect(r.totalMinor).toBeNull();
  });

  it("never picks a negative amount in the fallback", () => {
    const r = parseHeuristic(["TOKO MAJU", "04 Nov 2026", "Refund (Rp 50.000)", "Kopi Rp 20.000"], hints);
    expect(r.totalMinor).toBe(idr("20000"));
    expect(r.confidence.total).toBe(0.3);
  });

  it("keeps a total line that mentions included VAT", () => {
    const r = parseHeuristic(["CAFE ROMA", "04/11/2026", "Espresso 4,50", "TOTAL incl. VAT €7,50"], {
      ...hints,
      homeCurrency: "EUR",
    });
    expect(r.totalMinor).toBe(toMinor("7.50", "EUR"));
    expect(r.currency).toBe("EUR");
  });

  it("keeps a total line that mentions the tip", () => {
    const r = parseHeuristic(["JOE'S GRILL", "11/04/2026", "Subtotal $20.00", "Total with tip $24.00"], hints);
    expect(r.totalMinor).toBe(toMinor("24.00", "USD"));
    expect(r.currency).toBe("USD");
  });

  it("does not read phone numbers as money", () => {
    const r = parseHeuristic(["Catatan rapat 04 Nov 2026", "Hubungi Andi 0812.3456.7890", "bawa proyektor"], hints);
    expect(r.totalMinor).toBeNull();
  });

  it("uses the absolute value of a debit-only record", () => {
    const r = parseHeuristic(["Transaksi QRIS-PT TOKO", "-Rp461.000", "27 Sep 2026, 13.41"], hints);
    expect(r.totalMinor).toBe(idr("461000"));
    expect(r.confidence.total).toBe(0.6);
  });

  it.each([
    [["Refund", "-Rp 50.000"]],
    [["Total Refund", "(Rp 50.000)"]],
    [["Pengembalian dana -Rp 50.000"]],
    [["Reembolso -€50,00"]],
    [["Erstattung -€50,00"]],
    [["返金 -¥500"]],
  ])("never reads a refund record as spend: %j", (lines) => {
    const r = parseHeuristic(["TOKO MAJU", "04 Nov 2026", ...lines], hints);
    expect(r.totalMinor).toBeNull();
  });

  it("treats a parenthesised tax note after TOTAL as a qualifier", () => {
    const r = parseHeuristic(["CAFE ROMA", "04/11/2026", "Latte €4,50", "Cake €3,00", "TOTAL (TAX INCLUDED) €7,50"], hints);
    expect(r.totalMinor).toBe(toMinor("7.50", "EUR"));
    expect(r.confidence.total).toBeGreaterThan(0.3);
  });

  it("treats a payment method after Total Bayar as a qualifier", () => {
    const r = parseHeuristic(["WARUNG BU SRI", "04 Nov 2026", "Nasi Rames Rp 15.000", "Total Bayar Cash Rp 20.000"], hints);
    expect(r.totalMinor).toBe(idr("20000"));
  });

  it("still skips a TOTAL TAX line", () => {
    const r = parseHeuristic(["SHOP", "11/04/2026", "TOTAL TAX $0.70", "Total Sales Tax $0.70", "TOTAL $10.70"], hints);
    expect(r.totalMinor).toBe(toMinor("10.70", "USD"));
  });

  it("keeps amounts on lines that only mention HP or No.", () => {
    expect(parseHeuristic(["TOKO SELULER", "04 Nov 2026", "Charger HP 150.000"], hints).totalMinor).toBe(idr("150000"));
    expect(parseHeuristic(["WARUNG", "04 Nov 2026", "No. 3 Nasi 25.000"], hints).totalMinor).toBe(idr("25000"));
  });

  it("ignores numbers on a phone-labelled line", () => {
    const r = parseHeuristic(["TOKO", "04 Nov 2026", "Telp 7086.315", "WA: 813.204"], hints);
    expect(r.totalMinor).toBeNull();
  });
});

describe("parseHeuristic currency without a printed symbol", () => {
  const sg = { homeCurrency: "SGD", today: new Date(2026, 11, 22) };
  // Wingz O Wingz, Bandung (2026-12-22 device run): no "Rp" anywhere on the slip.
  const wingz = [
    "Wingz O Wingz Antapani",
    "Jln Purwakarta No 29, Antapani Tengah, Bandung,",
    "Jawa Barat, 40291",
    "+62227208232",
    "Settle Time:",
    "20 Dec 2026 23:04",
    "Subtotal",
    "121.570",
    "Total",
    "121.570",
  ];

  it("reads an Indonesian slip as IDR, still flagged for checking, when home is SGD", () => {
    const r = parseHeuristic(wingz, sg);
    expect(r.currency).toBe("IDR");
    expect(r.totalMinor).toBe(toMinor("121570", "IDR"));
    expect(r.confidence.currency).toBe(0.3);
  });

  it("takes a +62 phone number alone as an Indonesian hint", () => {
    expect(parseHeuristic(["KOPI KITA", "Telp +62 21 555 0101", "Total 45.000"], sg).currency).toBe("IDR");
  });

  // Kopi Kita, Jakarta (2026-12-22 Redmi run, 1.0.2 (5)): no "Rp", "+62" or island name.
  it("reads a small-shop Indonesian slip as IDR from its everyday words", () => {
    const r = parseHeuristic(
      [
        "KOPI KITA",
        "Nama Toko 7 DB7",
        "Jl. Melati No. 12, Jakarta",
        "WA 0857-0177-9828",
        "Pembeli  Budi",
        "Pembayaran  Cash",
        "Tanggal  11/10/2026 11:31",
        "No Struk  SR10",
        "Kasir  Ahmad",
        "Kopi Susu Gula Aren (Cup)",
        "15,000 x 2  30,000",
        "Roti",
        "3,000 x 1  3,000",
        "TOTAL 3 QTY  33,000",
        "Bayar  50,000",
        "Kembali  17,000",
      ],
      sg,
    );
    expect(r).toMatchObject({ currency: "IDR", totalMinor: toMinor("33000", "IDR"), purchasedDate: "2026-10-11", purchasedTime: "11:31" });
    expect(r.confidence.currency).toBe(0.3);
  });

  it.each(["Tanggal 11/10/2026", "No Struk SR10", "Kasir Ahmad", "Jl. Melati 12, Jakarta", "Jl. Braga 5, Bandung"])(
    "takes %s alone as an Indonesian hint",
    (line) => {
      expect(parseHeuristic(["KOPI KITA", line, "Total 33,000"], sg).currency).toBe("IDR");
    },
  );

  it("does not take Malay receipt words as Indonesian", () => {
    const r = parseHeuristic(
      ["KEDAI KOPI MEDAN TUANKU", "Tarikh 11/10/2026", "No Resit 10", "Juruwang Aminah", "Jumlah 12.50", "Tunai 20.00", "Baki 7.50", "Sila datang kembali"],
      sg,
    );
    expect(r.currency).toBe("SGD");
  });

  it("does not take a Malaysian Jln address as Indonesian", () => {
    const r = parseHeuristic(["KEDAI MAMAK", "Jln Ampang, 50450 Kuala Lumpur", "Terima kasih", "Total 12.50"], sg);
    expect(r.currency).toBe("SGD");
    expect(r.confidence.currency).toBe(0);
  });
});

// Pertamina subsidised-fuel slip (2026-12-22 Redmi run, 1.0.2 (5)): 159,645 was read as the total.
describe("parseHeuristic subsidised-fuel slip", () => {
  const top = ["SPBU CISEUREUH", "Waktu  15/09/2025 08:57:01", "Nama Produk  PERTALITE", "Volume  (L) 15.00 liter", "Informasi Harga BBM (Rp/liter)", "Harga Non Subsidi  10,643", "Subsidi Pemerintah  643", "Harga Jual  10,000", "Total Penjual (Rp)"];
  const bottom = ["CASH", "150,000", "No Plat  D1822AJW", "Odometer  110,549"];

  it("takes what the customer paid, not the price without the subsidy", () => {
    const r = parseHeuristic([...top, "Tanpa Subsidi  159,645", "Subsidi Pemerintah  9,645", "Dibayar Konsumen  150,000", ...bottom], hints);
    expect(r.totalMinor).toBe(idr("150000"));
    expect(r.confidence.total).toBe(0.9);
  });

  it("asks to check the total when a tilted scan puts the amounts on their own lines", () => {
    const r = parseHeuristic([...top, "159,645", "Tanpa Subsidi", "9,645", "Subsidi Pemerintah", "150,000", "Dibayar Konsumen", ...bottom], hints);
    expect(r.confidence.total).toBeLessThan(0.6);
  });
});
