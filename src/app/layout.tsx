import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-space-grotesk",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Jammie's Jim Jam — Can You Spot Your Own Brand?",
  description:
    "45-second Brand Blind Test. Pick your real brand voice out of generic ChatGPT slop and cliché competitors. Made with Jammie.",
  openGraph: {
    title: "Jammie's Jim Jam — Can You Spot Your Own Brand?",
    description:
      "Think your brand has a real voice? Prove it in 45 seconds. Zero signup.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FF2E3B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-[100dvh] bg-[#191716] font-sans text-jammie-ink antialiased selection:bg-jammie-acid selection:text-jammie-ink">
        <div className="mx-auto min-h-[100dvh] w-full max-w-[430px] bg-jammie-cream shadow-[0_0_0_2px_#121212] sm:my-0">
          {children}
        </div>
      </body>
    </html>
  );
}
