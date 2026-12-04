import { Hind_Siliguri, Inter } from "next/font/google";

/** Main font (all weights). */
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", adjustFontFallback: false });

/** Bangla text such as the location note. */
export const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500"], variable: "--font-hind", display: "swap", adjustFontFallback: false });
