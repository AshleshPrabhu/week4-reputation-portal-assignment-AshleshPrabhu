'use client';

import { Button } from '@/components/ui/button';
import TierBadge from '@/components/TierBadge';
import { User, CheckCircle, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAccount, useReadContract, useChainId, useWriteContract } from 'wagmi';
import { useEffect, useState } from 'react';
import {CONTRACT_ADDRESS, ABI} from "@/lib/contract"
import { toast } from 'sonner';

export default function Dashboard() {
  const { isConnected, address } = useAccount();
  const { writeContractAsync, isPending } = useWriteContract();
  const [isMinting, setIsMinting] = useState(false);

  const chainId = useChainId();
  const router = useRouter();
  const [hasTimedOut, setHasTimedOut] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      router.push('/');
    }
  }, [isConnected, router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHasTimedOut(true);
    }, 10000); 

    return () => clearTimeout(timer);
  }, []);

  const { data: contractData, isLoading, error, isError,refetch } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: "getUserInfo",
    args: [address],
    query: { 
      enabled: !!address,
      retry: 3,
      retryDelay: 1000,
    },
  });
  
  console.log('Contract data:', contractData);
  console.log('Loading:', isLoading);
  console.log('Error:', error);
  console.log('Address:', address);
  console.log('Contract Address:', CONTRACT_ADDRESS);
  console.log('Chain ID:', chainId);

  if (!isConnected) return null;

  if (isLoading && hasTimedOut) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center text-yellow-400">
          <p>Request timed out</p>
          <p className="text-sm mt-2">The contract might not exist at this address</p>
          <p className="text-xs mt-2">Contract: {CONTRACT_ADDRESS}</p>
          <p className="text-xs">Chain: Sepolia ({chainId})</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-yellow-600 text-black rounded hover:bg-yellow-500"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center text-white">Loading contract data...</div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center text-red-400">
          <p>Error loading contract data:</p>
          <p className="text-sm mt-2">{error?.message}</p>
          <p className="text-xs mt-2">Contract: {CONTRACT_ADDRESS}</p>
          <p className="text-xs">Address: {address}</p>
          <p className="text-xs">Chain ID: {chainId}</p>
        </div>
      </main>
    );
  }

  if (!contractData && !isLoading && !isError) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center text-yellow-400">
          <p>No user data found</p>
          <p className="text-sm mt-2">Make sure your wallet is on the correct network (Sepolia)</p>
          <p className="text-xs mt-2">Current Chain ID: {chainId} (should be 11155111 for Sepolia)</p>
          <p className="text-xs">Contract: {CONTRACT_ADDRESS}</p>
          <p className="text-xs">Address: {address}</p>
        </div>
      </main>
    );
  }

  const xp = contractData ? Number((contractData as any)[0]) : 0;
  const tierNumber = contractData ? Number((contractData as any)[1]) : 0;
  const hasSilver = contractData ? (contractData as any)[2] : false;
  const hasGold = contractData ? (contractData as any)[3] : false;

  const getTierName = (tierNum: number): 'Bronze' | 'Silver' | 'Gold' => {
    switch (tierNum) {
      case 0: return 'Bronze';
      case 1: return 'Silver';
      case 2: return 'Gold';
      default: return 'Bronze';
    }
  };

  const tier = getTierName(tierNumber);
  
  const isEligible = (tier === 'Silver' && !hasSilver) || (tier === 'Gold' && (!hasSilver || !hasGold));

  const userData = {
    walletAddress: address?.slice(0, 6) + '...' + address?.slice(-4),
    xp,
    tier,
    isEligible,
    hasSilver,
    hasGold
  };

  const tierColors = {
    Bronze: 'from-amber-900/20 to-amber-950/20 border-amber-900/50',
    Silver: 'from-gray-700/20 to-gray-900/20 border-gray-700/50',
    Gold: 'from-yellow-600/20 to-yellow-900/20 border-yellow-600/50',
  };

  const nextTierXP = {
    Bronze: 100, 
    Silver: 300,
    Gold: 0,
  };

  const handleMint = async () => {
  setIsMinting(true);
  try {
    if (!address) return;

    await writeContractAsync({
      address: CONTRACT_ADDRESS,
      abi: ABI,
      functionName: "mintNFT",
    });
    await refetch();
    toast.success("NFT Minted Successfully!");
  } catch (err: any) {
    console.log("Mint Error:", err);

    if (err?.message?.includes("TierTooLow")) {
      toast.error("Not enough XP to mint yet.");
    } else if (err?.message?.includes("AlreadyMinted")) {
      toast.error("You already minted this tier NFT.");
    } else {
      toast.error("Mint failed. Check wallet + gas.");
    }
  } finally {
    setIsMinting(false);
  }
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
                      width: `${Math.min((userData.xp / nextTierXP[userData.tier]) * 100, 100)}%`,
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
                    {userData.tier === 'Bronze' 
                      ? 'Reach Silver tier to mint'
                      : 'Already minted for this tier'
                    }
                  </span>
                </>
              )}
            </div>

            <div className="bg-black/30 rounded-lg p-4 border border-gray-800">
              <p className="text-gray-400 text-sm mb-2">Available NFT</p>
              <p className="text-white font-semibold text-lg mb-3">
                {userData.tier == "Bronze"?"None":`${userData.tier} Identity`}
              </p>
              <Button
                disabled={isPending || isMinting }
                onClick={handleMint}
                className="w-full bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending || isMinting ? "Minting..." : "Mint NFT"}
              </Button>

            </div>

            <div className="text-xs text-gray-500 space-y-1">
              <p>Minting requirements:</p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>Minimum Silver tier (100+ XP)</li>
                <li>Wallet connected</li>
                <li>Not previously minted</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}