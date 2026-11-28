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
            <header className="bg-white shadow-sm">
              <nav className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
                <Link href="/" className="text-2xl font-bold text-primary">
                  FashionHub
                </Link>
                <nav className="space-x-4">
                  <Link href="/" className="hover:text-primary">
                    Home
                  </Link>
                  <Link href="/login" className="hover:text-primary">
                    Login
                  </Link>
                  <Link href="/wardrobe" className="hover:text-primary">
                    Wardrobe
                  </Link>
                </nav>
              </nav>
            </header>

            <main className="flex-1 max-w-7xl mx-auto px-4 py-6">
              {children}
            </main>

            <footer className="bg-white shadow-inner mt-auto">
              <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
                © 2026 FashionHub. All rights reserved.
              </div>
            </footer>
          </WardrobeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}