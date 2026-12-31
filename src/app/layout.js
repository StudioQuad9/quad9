// @/app/layout.js

import { 
  Noto_Sans_JP,
  Noto_Serif_JP, 
  Inter,
  EB_Garamond,
} from "next/font/google";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import GsapScrollReveal from "@/components/ui/GsapScrollReveal";

import "@/styles/reset.css";
import "./globals.scss";

const notoSans = Noto_Sans_JP({
  // Next.js 16.4.5 時点で japanese は subsets の指定対象外
  subsets: ["latin"],
  display: "swap",
  variable: "--ff-gothic", // 100〜900
});

const notoSerif = Noto_Serif_JP({
  subsets: ["latin"],
  display: "swap",
  variable: "--ff-mincho", // 200〜900
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-gothic-en", // 100〜900
});

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mincho-en", // 400〜800
});

export const metadata = {
  title: {
    default: "Web Foundation",
    template: "%s | Web Foundation",
  },
  description: "WEB制作のための共通UI部品と開発基盤",
};

// export const metadata = {
//   title: {
//     default: "Awai Studio",
//     template: "%s | Awai Studio",
//   },
//   description: "Awai Studio のポートフォリオサイト",
// };

export default function RootLayout({ children }) {
  return (
    <html
      lang="ja"
      className={`
        ${notoSans.variable}
        ${notoSerif.variable}
        ${inter.variable}
        ${ebGaramond.variable}
      `}
    >
      <body>
        <GsapScrollReveal />
        <Header />
        <main className="site-main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}