'use client';

import { Button } from '@/components/ui/button';
import { WalletOptions } from './WalletOptions';
import { Wallet } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center space-y-8 max-w-2xl mx-auto">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-white">
            Reputation Portal
          </h1>
          <p className="text-xl text-gray-400">
            Track your reputation, earn XP, and mint identity NFTs
          </p>
        </div>

        <div className="flex justify-center">
          <WalletOptions>
            <Button className="bg-white text-black hover:bg-gray-200 px-8 py-4 text-lg flex items-center space-x-2">
              <Wallet className="w-5 h-5" />
              <span>Connect Wallet</span>
            </Button>
          </WalletOptions>
        </div>
      </div>
    </main>
  );
}
