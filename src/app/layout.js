import { Outfit } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata = {
  title: "Paaltu — AI pet care for Pakistan",
  description: "Care for your cat, dog or parrot the right way.",
};

export const viewport = {
  themeColor: "#f6f1ee",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${outfit.variable} antialiased`}>
      <body className="font-sans">
        {/* Phone-width column, centred on big screens */}
        <div className="mx-auto min-h-screen max-w-md px-5 pb-28 pt-6">
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}