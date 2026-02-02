'use client';

import { Button } from '@/components/ui/button';
import TierBadge from '@/components/TierBadge';
import { User, CheckCircle, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAccount } from 'wagmi';
import { useEffect } from 'react';

export default function Dashboard() {
  const { isConnected } = useAccount();
  const router = useRouter();

  useEffect(() => {
    if (!isConnected) {
      router.push('/');
    }
  }, [isConnected, router]);

  if (!isConnected) return null;
  const userData = {
    walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    xp: 750,
    tier: 'Silver' as 'Bronze' | 'Silver' | 'Gold',
    isEligible: true,
  };

  const tierColors = {
    Bronze: 'from-amber-900/20 to-amber-950/20 border-amber-900/50',
    Silver: 'from-gray-700/20 to-gray-900/20 border-gray-700/50',
    Gold: 'from-yellow-600/20 to-yellow-900/20 border-yellow-600/50',
  };

  const nextTierXP = {
    Bronze: 500,
    Silver: 1000,
    Gold: 0,
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Member Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div
            className={`bg-gradient-to-br ${tierColors[userData.tier]} border rounded-lg p-8`}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <User className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-400 text-sm font-mono">
                    {userData.walletAddress}
                  </span>
                </div>
                <TierBadge tier={userData.tier} size="lg" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-black/30 rounded-lg p-4 border border-gray-800">
                <div className="mb-2">
                  <span className="text-gray-400 text-sm">Current XP</span>
                </div>
                <p className="text-3xl font-bold text-white">{userData.xp}</p>
              </div>

              <div className="bg-black/30 rounded-lg p-4 border border-gray-800">
                <div className="mb-2">
                  <span className="text-gray-400 text-sm">Next Tier</span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {userData.tier === 'Gold'
                    ? 'Max'
                    : `${nextTierXP[userData.tier]} XP`}
                </p>
              </div>
            </div>

            {userData.tier !== 'Gold' && (
              <div>
                <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
                  <span>Progress to next tier</span>
                  <span>
                    {userData.xp} / {nextTierXP[userData.tier]} XP
                  </span>
                </div>
                <div className="w-full bg-gray-900 rounded-full h-2">
                  <div
                    className="bg-yellow-500 h-2 rounded-full"
                    style={{
                      width: `${(userData.xp / nextTierXP[userData.tier]) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-950 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Mint NFT</h2>

          <div className="space-y-4">
            <div
              className={`flex items-center space-x-2 p-3 rounded-lg ${
                userData.isEligible
                  ? 'bg-green-950 border border-green-900'
                  : 'bg-red-950 border border-red-900'
              }`}
            >
              {userData.isEligible ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-green-300 text-sm">
                    You are eligible to mint
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-500" />
                  <span className="text-red-300 text-sm">
                    Not eligible to mint yet
                  </span>
                </>
              )}
            </div>

            <div className="bg-black/30 rounded-lg p-4 border border-gray-800">
              <p className="text-gray-400 text-sm mb-2">Your Tier NFT</p>
              <p className="text-white font-semibold text-lg mb-3">
                {userData.tier} Identity
              </p>
              <Button
                disabled={!userData.isEligible}
                className="w-full bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Mint NFT
              </Button>
            </div>

            <div className="text-xs text-gray-500 space-y-1">
              <p>Minting requirements:</p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>Complete profile setup</li>
                <li>Minimum 100 XP</li>
                <li>Wallet connected</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
