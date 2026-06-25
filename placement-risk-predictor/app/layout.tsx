import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Placement Risk Predictor",
  description: "Track student placement eligibility, company fit, and academic risk alerts."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
