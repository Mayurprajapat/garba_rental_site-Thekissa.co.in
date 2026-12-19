import "./globals.css";
import { Inter } from "next/font/google";
import Link from "next/link";
import { AuthProvider } from "@/components/OTPProvider";
import { WardrobeProvider } from "@/components/WardrobeContext";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <WardrobeProvider>
            <header className="border-white-10 border-b bg-noir py-3">
              <nav className="max-w-7xl mx-auto px-4 flex justify-between items-center">
                <Link href="/" className="text-off font-display text-xl">
                  Garba Rentals
                </Link>
                <nav className="hidden md:flex space-x-6">
                  <Link href="/" className="hover:text-lime transition-colors">Home</Link>
                  <Link href="/wardrobe" className="hover:text-lime transition-colors">Wardrobe</Link>
                  <Link href="/login" className="hover:text-lime transition-colors">Login</Link>
                </nav>
              </nav>
            </header>
          </WardrobeProvider>
        </AuthProvider>

        <main className="flex-1 max-w-7xl mx-auto px-4 py-8">
          {children}
        </main>

        <footer className="border-t border-white-10 bg-coal py-8">
          <div className="max-w-7xl mx-auto px-4 text-off-60 text-center">
            © 2026 Garba Rentals. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}