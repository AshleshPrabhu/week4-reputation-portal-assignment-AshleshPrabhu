import { Award } from 'lucide-react';

interface TierBadgeProps {
  tier: 'Bronze' | 'Silver' | 'Gold';
  size?: 'sm' | 'md' | 'lg';
}

export default function TierBadge({ tier, size = 'md' }: TierBadgeProps) {
  const colors = {
    Bronze: 'bg-amber-900 text-amber-200 border-amber-700',
    Silver: 'bg-gray-700 text-gray-200 border-gray-500',
    Gold: 'bg-yellow-600 text-yellow-100 border-yellow-500',
  };

  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <span
      className={`inline-flex items-center space-x-1 rounded-md border font-semibold ${colors[tier]} ${sizes[size]}`}
    >
      <Award className="w-4 h-4" />
      <span>{tier}</span>
    </span>
  );
}
