import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Navbar from '@/components/Navbar';
import { Toaster } from 'sonner';
import WalletConnect from './WalletConnect';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Identity Member Portal',
  description: 'Web3 Member Portal & Validator Dashboard'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <WalletConnect>
          <div className="min-h-screen bg-black">
            <Toaster/>
            <Navbar />
            {children}
          </div>
        </WalletConnect>
      </body>
    </html>
  );
}
