import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mumbra Pneumonia Surveillance | Snap 3D Map",
  description: "Vibrant Snap Map–style 3D Hospital Disease Surveillance Map of Mumbra, Thane, Maharashtra.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} font-sans h-full antialiased`}>
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css"
        />
      </head>
      <body className="h-full w-full overflow-hidden bg-[#F7F5EE] text-gray-900 selection:bg-purple-500 selection:text-white font-[var(--font-poppins),sans-serif]">
        {children}
      </body>
    </html>
  );
}
