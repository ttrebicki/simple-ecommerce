import { PropsWithChildren } from "react";

import { inter } from "@/lib/constants/fonts";
import { Navbar } from "@/ui/layout/Navbar";
import { Footer } from "@/ui/layout/Footer";
export { metadata } from "@/lib/constants/seo";
import { layoutConstraintsCn } from "@/lib/constants/ui";
import { themeScript } from "@/lib/constants/theme";

import "./globals.css";
import React from "react";
import { Toaster } from "react-hot-toast";

export default async function RootLayout({
  children,
}: Readonly<PropsWithChildren>) {
  return (
    // The theme script sets data-theme before React hydrates.
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${inter.className} antialiased min-h-dvh flex flex-col bg-page text-text`}
      >
        <Navbar />
        <main
          className={`${layoutConstraintsCn} flex flex-1 flex-col pt-5 md:pt-10 lg:pt-12`}
        >
          {children}
        </main>
        <Footer />
        <Toaster
          position="top-center"
          containerStyle={{ top: 80 }}
          toastOptions={{
            style: {
              background: "var(--text)",
              color: "var(--page)",
              borderRadius: "16px",
              minHeight: "56px",
              padding: "6px 8px 6px 16px",
            },
            success: {
              iconTheme: { primary: "var(--accent)", secondary: "#171717" },
            },
          }}
        />
      </body>
    </html>
  );
}
