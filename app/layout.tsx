import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";

import "@/styles/globals.css";

import { Toaster } from "sonner";

import { Analytics } from "@/components/analytics";
import { SoundEffects } from "@/components/ui/sound";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WebMcp } from "@/components/web-mcp";
import { ROUTES } from "@/constants/routes";
import { META_THEME_COLORS } from "@/constants/site";
import { env } from "@/env";
import { GridModeProvider } from "@/providers/grid-mode-provider";
import { HapticsProvider } from "@/providers/haptics-provider";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { JsonLdScripts } from "@/seo/json-ld";
import { baseMetadata } from "@/seo/metadata";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geist_mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400"],
});

const plus_jakarta_sans = Plus_Jakarta_Sans({
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
});

export const viewport: Viewport = {
  initialScale: 1,
  themeColor: META_THEME_COLORS.light,
  viewportFit: "cover",
  width: "device-width",
};

export const metadata: Metadata = baseMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLdScripts />
        <link rel="ai-catalog" href={ROUTES.AI_CATALOG} />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
                }
              } catch (_) {}
            `,
          }}
        />
        <meta name="theme-color" content={META_THEME_COLORS.light} />
      </head>
      <body
        className={`overscroll-none font-sans flex flex-col min-h-screen ${geist.variable} ${geist_mono.variable} ${plus_jakarta_sans.variable}`}
      >
        <ThemeProvider>
          <QueryProvider>
            <Analytics projectId={env.NEXT_PUBLIC_CLARITY_PROJECT_ID} />
            <WebMcp />
            <TooltipProvider>
              <SoundEffects>
                <HapticsProvider>
                  <GridModeProvider>
                    {children}
                    <Toaster richColors />
                  </GridModeProvider>
                </HapticsProvider>
              </SoundEffects>
            </TooltipProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
