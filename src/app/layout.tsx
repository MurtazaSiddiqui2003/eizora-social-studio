import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eizora Social Studio",
  description: "Create, plan and organise social media content across every brand.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
