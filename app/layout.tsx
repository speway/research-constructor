import type { Metadata, Viewport } from "next";
import "@fontsource-variable/golos-text";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0e6156" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1413" },
  ],
};

export const metadata: Metadata = {
  title: "Конструктор исследования",
  description:
    "Рабочая среда для психологического исследования: тема, теория, дизайн, эксперимент, методы, анализ, этика и безопасное проектирование данных.",
  other: { "codex-preview": "development" },
  icons: { icon: "/favicon.svg?v=5", shortcut: "/favicon.svg?v=5" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" data-theme="monograph" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
          const theme = localStorage.getItem("research-constructor-theme");
          if (["monograph","atelier-dark","high-contrast"].includes(theme)) document.documentElement.dataset.theme = theme;
        } catch {}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
