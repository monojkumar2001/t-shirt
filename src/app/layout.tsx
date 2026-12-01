import type { Metadata, Viewport } from "next";
import { DM_Sans, Syne } from "next/font/google";
import { CartProvider } from "@/components/cart/CartProvider";
import { ProductJsonLd } from "@/components/seo/ProductJsonLd";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const siteName = "Vitrine";
const siteTitle = "Vitrine | Premium 3D Virtual Fashion Store";
const siteDescription =
  "Shop clothing, caps, shoes, and bags inside an interactive 3D boutique showroom with live product selection and cart checkout.";
const ogImage = "/assets/image/poster-1.webp";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: siteTitle,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "3D ecommerce",
    "virtual fashion store",
    "interactive showroom",
    "clothing",
    "caps",
    "shoes",
    "bags",
    "Vitrine",
  ],
  authors: [{ name: "Vitrine" }],
  creator: "Vitrine",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "Vitrine 3D virtual fashion boutique",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
  category: "shopping",
};

export const viewport: Viewport = {
  themeColor: "#E8DFD0",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
      <body>
        <ProductJsonLd />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
