import { Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TaskCardProps {
  taskName: string;
  xpReward: number;
  description: string;
  onSubmit: () => void;
}

export default function TaskCard({
  taskName,
  xpReward,
  description,
  onSubmit,
}: TaskCardProps) {
  return (
    <div className="bg-gray-950 border border-gray-800 rounded-lg p-4 hover:border-gray-700 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-white font-semibold text-lg">{taskName}</h3>
        <div className="flex items-center space-x-1 text-yellow-500">
          <Trophy className="w-4 h-4" />
          <span className="font-bold">{xpReward} XP</span>
        </div>
      </div>
      <p className="text-gray-400 text-sm mb-4">{description}</p>
      <Button
        onClick={onSubmit}
        className="w-full bg-gray-800 hover:bg-gray-700 text-white border border-gray-700"
      >
        Submit Proof
      </Button>
    </div>
  );
}
