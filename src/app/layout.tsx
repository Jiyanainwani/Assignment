import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Request Desk",
  description: "A simple request review workflow",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
