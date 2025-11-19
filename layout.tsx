import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// 使用Inter字体替代Geist，更适合漫画查看应用
const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "XKCD Comic Viewer",
  description: "Browse and like XKCD comics with this interactive viewer",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black`}>
        {children}
      </body>
    </html>
  );
}
