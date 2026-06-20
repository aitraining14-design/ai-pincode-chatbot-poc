export const metadata = {
  title: "IIIT Naya Raipur - AI Knowledge Assistant",
  description: "Dr. SPM International Institute of Information Technology, Naya Raipur - AI-powered Knowledge Assistant",
};

import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'] })

import "../global.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
