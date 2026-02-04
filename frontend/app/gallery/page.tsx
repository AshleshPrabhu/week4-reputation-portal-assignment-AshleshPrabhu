'use client';

import NFTCard from '@/components/NFTCard';
import { ABI, CONTRACT_ADDRESS, NFT_ABI } from '@/lib/contract';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {useAccount, useChainId, useReadContract} from 'wagmi'

export default function Gallery() {
  const { isConnected, address } = useAccount();
  const chainId = useChainId();
  const router = useRouter();
  const [hasTimedOut, setHasTimedOut] = useState(false);
  const [isLoadingNFTs, setIsLoadingNFTs] = useState(false);
  
  const { data: contractData, isLoading, error, isError } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: "getUserInfo",
    args: [address],
    query: { 
      enabled: !!address && isConnected,
      retry: 3,
      retryDelay: 1000,
    },
  });

  const { data: silverNFT } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: "silverNFT",
    query: {
      enabled: !!address && isConnected && contractData && (contractData as any)[2],
    },
  });

  const { data: goldNFT } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: "goldNFT", 
    query: {
      enabled: !!address && isConnected && contractData && (contractData as any)[3],
    },
  });
    const hasSilver = contractData ? (contractData as any)[2] : false;
    const hasGold = contractData ? (contractData as any)[3] : false;

  const { data: silverTokenURI } = useReadContract({
    address: silverNFT as `0x${string}`,
    abi: NFT_ABI,
    functionName: "tokenURI",
    args: [BigInt(1)],
    query: { enabled: !!silverNFT && hasSilver },
  });

  const { data: goldTokenURI } = useReadContract({
    address: goldNFT as `0x${string}`,
    abi: NFT_ABI,
    functionName: "tokenURI",
    args: [BigInt(1)],
    query: { enabled: !!goldNFT && hasGold },
  });

  function ipfsToHttp(uri: string) {
    return uri.replace(
      "ipfs://",
      "https://gateway.pinata.cloud/ipfs/"
    );
  }

  const [silverImage, setSilverImage] = useState("");
  const [goldImage, setGoldImage] = useState("");

  useEffect(() => {
    async function loadNFT() {
      if (silverTokenURI) {
        const meta = await fetch(ipfsToHttp(silverTokenURI as string)).then(r =>
          r.json()
        );
        setSilverImage(ipfsToHttp(meta.image));
      }

      if (goldTokenURI) {
        const meta = await fetch(ipfsToHttp(goldTokenURI as string)).then(r =>
          r.json()
        );
        setGoldImage(ipfsToHttp(meta.image));
      }
    }

    loadNFT();
  }, [silverTokenURI, goldTokenURI]);


  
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
  

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">NFT Gallery</h1>
        <p className="text-gray-400">Browse all minted identity NFTs</p>
      </div>

      {isLoadingNFTs ? (
        <div className="flex justify-center items-center py-12">
          <p className="text-gray-400">Loading NFTs...</p>
        </div>
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {hasSilver && (
            <NFTCard
              tier="Silver"
              tokenId="1"
              imageUrl={silverImage}
              marketplaceUrl={`https://sepolia.etherscan.io/token/${silverNFT}`}
            />
          )}

          {hasGold && (
            <NFTCard
              tier="Gold"
              tokenId="1"
              imageUrl={goldImage}
              marketplaceUrl={`https://sepolia.etherscan.io/token/${goldNFT}`}
            />
          )}

      </div>
      )}

      {!isLoadingNFTs && (!hasGold && !hasSilver) && (
        <div className="bg-gray-950 border border-gray-800 rounded-lg p-12 text-center">
          <p className="text-gray-500">No NFTs minted yet</p>
        </div>
      )}
    </main>
  );
}
