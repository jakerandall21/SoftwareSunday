import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Software Sunday",
  description: "A weekly issue for software and AI investors",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
