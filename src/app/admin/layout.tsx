import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Painel Solare Beach Fashion", template: "%s | Painel Solare Beach Fashion" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
