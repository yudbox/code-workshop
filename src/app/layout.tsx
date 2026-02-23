import type { Metadata } from "next";
import { Providers } from "@/components/shared/Providers";
import Header from "@/components/shared/Header";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "User Directory",
  description: "Browse and search through our user list",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
