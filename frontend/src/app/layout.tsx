import "./globals.css";
import { Merriweather, Inter } from "next/font/google";
import { LanguageProvider } from "@/i18n";
import { AuthProvider } from "@/contexts/auth-context";
import { NetworkStatus } from "@/components/network-status";
import { ErrorBoundary } from "@/components/error-boundary";

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh" className={`${merriweather.variable} ${inter.variable}`}>
      <body className="app-body">
        <main className="app-root">
          <LanguageProvider>
            <ErrorBoundary>
              <AuthProvider>
                <NetworkStatus />
                {children}
              </AuthProvider>
            </ErrorBoundary>
          </LanguageProvider>
        </main>
      </body>
    </html>
  );
}
