import type { Metadata } from "next";
import { DM_Sans, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { getPublishedCmsBundle } from "@/lib/cms";
import type { FontFamilyOption } from "@/lib/cms-types";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const interFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dmsans",
  display: "swap",
});

const FONT_STACK: Record<FontFamilyOption, string> = {
  "Google Sans Flex":
    '"Google Sans Flex", var(--font-jakarta), -apple-system, BlinkMacSystemFont, sans-serif',
  "Plus Jakarta Sans":
    "var(--font-jakarta), -apple-system, BlinkMacSystemFont, sans-serif",
  Inter: "var(--font-inter), -apple-system, BlinkMacSystemFont, sans-serif",
  "DM Sans": "var(--font-dmsans), -apple-system, BlinkMacSystemFont, sans-serif",
};

export async function generateMetadata(): Promise<Metadata> {
  const { sections } = await getPublishedCmsBundle();
  const site = sections.site_settings;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: site.seoTitle,
    description: site.seoDescription,
    openGraph: {
      title: site.seoTitle,
      description: site.seoDescription,
      type: "website",
      images: site.ogImage ? [{ url: site.ogImage }] : undefined,
    },
    icons: site.faviconUrl ? { icon: site.faviconUrl } : undefined,
  };
}

async function DynamicThemeVars() {
  const { sections } = await getPublishedCmsBundle();
  const { primaryColor, fontFamily } = sections.site_settings;
  const fontCss = FONT_STACK[fontFamily] ?? FONT_STACK["Google Sans Flex"];

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `:root { --primary-blue: ${primaryColor || "#1C6BCF"}; --font-active: ${fontCss}; }`,
      }}
    />
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${interFont.variable} ${dmSans.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <Suspense fallback={null}>
          <DynamicThemeVars />
        </Suspense>
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
