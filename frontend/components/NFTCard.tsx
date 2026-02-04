import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TierBadge from './TierBadge';
import Link from 'next/link';

interface NFTCardProps {
  tier: "Bronze" | "Silver" | "Gold";
  tokenId: string;
  imageUrl: string;
  marketplaceUrl: string;
}


export default function NFTCard({ tier, tokenId, imageUrl,marketplaceUrl }: NFTCardProps) {
  return (
    <div className="bg-gray-950 border border-gray-800 rounded-lg overflow-hidden hover:border-gray-700 transition-colors">
      <div className="aspect-square bg-gray-900 flex items-center justify-center">
        {imageUrl ? (
          <img src={imageUrl} alt={`${tier} NFT`} className="w-full h-full object-cover" />
        ) : (
          <div className="text-gray-600 text-center">
            <div className="text-4xl mb-2">NFT</div>
            <div className="text-sm">#{tokenId}</div>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <TierBadge tier={tier} size="sm" />
          <span className="text-gray-500 text-sm">#{tokenId}</span>
        </div>
        <Link
          className="w-full bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 flex items-center justify-center space-x-2"
          href={marketplaceUrl}
          target='_blank'
        >
          <span>View on NFT explorer</span>
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
