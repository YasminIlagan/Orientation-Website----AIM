import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Revise Onboarding Portal UI",
  description:
    "Streamlines corporate onboarding by providing applicants with a clear, user-friendly portal to access essential resources and complete required tasks efficiently.",
  robots: "noindex, nofollow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="h-full">{children}</body>
    </html>
  );
}
