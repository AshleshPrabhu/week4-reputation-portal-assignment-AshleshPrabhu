'use client';

import { useEffect, useState } from 'react';
import TaskCard from '@/components/TaskCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Link2, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {useAccount} from 'wagmi';

const tasks = [
  {
    id: 1,
    taskName: 'Follow on Twitter',
    xpReward: 50,
    description: 'Follow our official Twitter account and retweet the pinned post',
  },
  {
    id: 2,
    taskName: 'Join Discord',
    xpReward: 100,
    description: 'Join our Discord server and introduce yourself in the welcome channel',
  },
  {
    id: 3,
    taskName: 'Complete Profile',
    xpReward: 75,
    description: 'Fill out your profile information including bio and social links',
  },
  {
    id: 4,
    taskName: 'Refer a Friend',
    xpReward: 200,
    description: 'Invite a friend to join the platform using your referral link',
  },
  {
    id: 5,
    taskName: 'Create Content',
    xpReward: 150,
    description: 'Create and share content about the platform on social media',
  },
  {
    id: 6,
    taskName: 'Community Contribution',
    xpReward: 250,
    description: 'Help other members in the Discord or write a guide',
  },
];

export default function Tasks() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<typeof tasks[0] | null>(null);
  const [proofLink, setProofLink] = useState('');
  const [proofDescription, setProofDescription] = useState('');
  const { isConnected } = useAccount();
  const router = useRouter();
  
  useEffect(() => {
    if (!isConnected) {
      router.push('/');
    }
  }, [isConnected, router]);

  const handleSubmitProof = (task: typeof tasks[0]) => {
    setSelectedTask(task);
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    console.log('Submitting proof:', { task: selectedTask, proofLink, proofDescription });
    setIsDialogOpen(false);
    setProofLink('');
    setProofDescription('');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Available Tasks</h1>
        <p className="text-gray-400">Complete tasks to earn XP and progress through tiers</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            taskName={task.taskName}
            xpReward={task.xpReward}
            description={task.description}
            onSubmit={() => handleSubmitProof(task)}
          />
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-gray-950 border-gray-800 text-white">
          <DialogHeader>
            <DialogTitle>Submit Proof</DialogTitle>
            <DialogDescription className="text-gray-400">
              {selectedTask?.taskName} - {selectedTask?.xpReward} XP
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block flex items-center space-x-2">
                <Link2 className="w-4 h-4" />
                <span>Proof Link</span>
              </label>
              <Input
                placeholder="https://twitter.com/..."
                value={proofLink}
                onChange={(e) => setProofLink(e.target.value)}
                className="bg-gray-900 border-gray-800 text-white"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">
                Description (optional)
              </label>
              <Textarea
                placeholder="Add any additional details..."
                value={proofDescription}
                onChange={(e) => setProofDescription(e.target.value)}
                className="bg-gray-900 border-gray-800 text-white"
                rows={3}
              />
            </div>

            <Button
              onClick={handleSubmit}
              className="w-full bg-white text-black hover:bg-gray-200 flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Proof</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
