'use client';

import NFTCard from '@/components/NFTCard';
import { ABI, CONTRACT_ADDRESS } from '@/lib/contract';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {useAccount, useChainId, useReadContract} from 'wagmi'

export default function Gallery() {
  const { isConnected, address } = useAccount();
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
  
  const { data: contractData, isLoading, error, isError } = useReadContract({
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
  const hasSilver = contractData ? (contractData as any)[2] : false;
  const hasGold = contractData ? (contractData as any)[3] : false;
  let silverNFT;
  let goldNFT;
  if(hasSilver){
    const { data } = useReadContract({
      functionName: "silverNFT",
    });
    silverNFT = data;  
  }

  if(hasGold){
    const { data } = useReadContract({
      functionName: "goldNFT",
    });
    goldNFT = data;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">NFT Gallery</h1>
        <p className="text-gray-400">Browse all minted identity NFTs</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {
            hasSilver && (
              <NFTCard
                key={0}
                tier={'Silver'}
                tokenId={'0'}
                imageUrl={`https://testnets.opensea.io/assets/sepolia/${silverNFT}/1`}
              />
            )
          }
          {
            hasGold && (
              <NFTCard
                key={1}
                tier={'Gold'}
                tokenId={'1'}
                imageUrl = {`https://testnets.opensea.io/assets/sepolia/${goldNFT}/1`}
              />
            )
          }
      </div>

      {(!hasGold && !hasSilver) && (
        <div className="bg-gray-950 border border-gray-800 rounded-lg p-12 text-center">
          {/* <Image className="w-16 h-16 text-gray-700 mx-auto mb-4" /> */}
          <p className="text-gray-500">No NFTs minted yet</p>
        </div>
      )}
    </main>
  );
}
