'use client';

import NFTCard from '@/components/NFTCard';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {useAccount} from 'wagmi'

const mintedNFTs = [
  { id: '001', tier: 'Gold' as const, imageUrl: '' },
  { id: '002', tier: 'Gold' as const, imageUrl: '' },
  { id: '003', tier: 'Silver' as const, imageUrl: '' },
  { id: '004', tier: 'Silver' as const, imageUrl: '' },
  { id: '005', tier: 'Silver' as const, imageUrl: '' },
  { id: '006', tier: 'Bronze' as const, imageUrl: '' },
  { id: '007', tier: 'Bronze' as const, imageUrl: '' },
  { id: '008', tier: 'Bronze' as const, imageUrl: '' },
  { id: '009', tier: 'Gold' as const, imageUrl: '' },
  { id: '010', tier: 'Silver' as const, imageUrl: '' },
  { id: '011', tier: 'Bronze' as const, imageUrl: '' },
  { id: '012', tier: 'Gold' as const, imageUrl: '' },
];

export default function Gallery() {
  const { isConnected } = useAccount();
    const router = useRouter();
  
    useEffect(() => {
      if (!isConnected) {
        router.push('/');
      }
    }, [isConnected, router]);
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">NFT Gallery</h1>
        <p className="text-gray-400">Browse all minted identity NFTs</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {mintedNFTs.map((nft) => (
          <NFTCard
            key={nft.id}
            tier={nft.tier}
            tokenId={nft.id}
            imageUrl={nft.imageUrl}
          />
        ))}
      </div>

      {mintedNFTs.length === 0 && (
        <div className="bg-gray-950 border border-gray-800 rounded-lg p-12 text-center">
          {/* <Image className="w-16 h-16 text-gray-700 mx-auto mb-4" /> */}
          <p className="text-gray-500">No NFTs minted yet</p>
        </div>
      )}
    </main>
  );
}
