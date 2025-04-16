import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import Image from "next/image";
import KubeContextBadge from "@/components/KubeContextBadge";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "open-k0rdent-ui | k0rdent UI",
  description: "A UI tool for platform engineers to manage Kubernetes clusters, cluster templates and services",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen flex flex-col">
          <header className="bg-gray-100 text-black p-4 shadow-md">
            <div className="container mx-4 flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <Link href="/" className="flex items-center">
                  <Image 
                    src="/open-k0rdent-ui_transparent.png" 
                    alt="open-k0rdent-ui logo" 
                    width={50} 
                    height={50} 
                    className="mr-2"
                  />
                  <span className="text-2xl font-bold">open-k0rdent-ui</span>
                </Link>
                <KubeContextBadge />
              </div>
            </div>
          </header>
          
          <div className="flex flex-1">
            {/* Side Menu */}
            <aside className="w-64 bg-gray-200 text-black min-h-[calc(100vh-4rem)]">
              <nav className="px-2 py-4">
                <ul className="space-y-2">
                  <li>
                    <Link href="/" className="block px-4 py-2 hover:bg-gray-300 rounded transition-colors">
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/clusters" className="block px-4 py-2 hover:bg-gray-300 rounded transition-colors">
                      Clusters
                    </Link>
                    <ul className="mt-1 ml-4">
                      <li>
                        <Link href="/clustertemplates" className="block px-4 py-2 text-sm text-gray-800 hover:bg-gray-300 rounded transition-colors">
                          Templates
                        </Link>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <Link href="/services" className="block px-4 py-2 hover:bg-gray-300 rounded transition-colors">
                      Services
                    </Link>
                    <ul className="mt-1 ml-4">
                      <li>
                        <Link href="/servicetemplates" className="block px-4 py-2 text-sm text-gray-800 hover:bg-gray-300 rounded transition-colors">
                          Templates
                        </Link>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <Link href="/credentials" className="block px-4 py-2 hover:bg-gray-300 rounded transition-colors">
                      Credentials
                    </Link>
                  </li>
                  <li>
                    <Link href="/terminal" className="block px-4 py-2 hover:bg-gray-300 rounded transition-colors">
                      Terminal
                    </Link>
                  </li>
                </ul>
              </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-grow container mx-auto px-4 py-8">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
