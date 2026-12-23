/** Text around the page content (skip link, header, footer), per page language. */
export type Lang = "en" | "id";

type Chrome = {
  home: string;
  skip: string;
  legalNav: string;
  footerNav: string;
  privacyShort: string;
  termsShort: string;
  privacy: string;
  terms: string;
  madeBy: (entity: string, country: string) => string;
  noCookies: string;
  /** Link to the page in the other language, named in that language. */
  other: { href: string; label: string; lang: Lang };
};

export const chrome: Record<Lang, Chrome> = {
  en: {
    home: "/",
    skip: "Skip to content",
    legalNav: "Legal",
    footerNav: "Footer",
    privacyShort: "Privacy",
    termsShort: "Terms",
    privacy: "Privacy policy",
    terms: "Terms of use",
    madeBy: (entity, country) => `Made by ${entity}, ${country}.`,
    noCookies: "This website uses no cookies and no analytics.",
    other: { href: "/id", label: "Bahasa Indonesia", lang: "id" },
  },
  id: {
    home: "/id",
    skip: "Langsung ke isi",
    legalNav: "Legal",
    footerNav: "Kaki halaman",
    privacyShort: "Privasi",
    termsShort: "Ketentuan",
    privacy: "Kebijakan privasi (bahasa Inggris)",
    terms: "Ketentuan penggunaan (bahasa Inggris)",
    madeBy: (entity, country) => `Dibuat oleh ${entity}, ${country}.`,
    noCookies: "Situs ini tidak memakai cookie dan tidak memakai analitik.",
    other: { href: "/", label: "English", lang: "en" },
  },
};
