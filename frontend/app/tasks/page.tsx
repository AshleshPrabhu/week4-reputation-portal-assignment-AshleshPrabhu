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
import { Link2, Send, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {useAccount} from 'wagmi';
import axios from 'axios';
import { toast } from 'sonner';


interface Task{
  id:number,
  title:string,
  xp:number,
  description:string
}

export default function Tasks() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<typeof tasks[0] | null>(null);
  const [proofLink, setProofLink] = useState('');
  const [proofDescription, setProofDescription] = useState('');
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);
  const { isConnected,address } = useAccount();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([])
  
  useEffect(() => {
    if (!isConnected) {
      router.push('/');
    }
  }, [isConnected, router]);

  const handleSubmitProof = (task: typeof tasks[0]) => {
    setSelectedTask(task);
    setIsDialogOpen(true);
  };

  const getTasks = async()=>{
    setIsLoadingTasks(true);
    try {
      const res = await axios.post("/api/user/tasks",{walletAddress:address});
      if(res.status==200){
        toast.success("tasks fetched successfully");
        console.log(res)
        setTasks(res.data.tasks);
      }
    } catch (error) {
      console.log(error)
      toast.error("failed to fetch tasks try again");
    } finally {
      setIsLoadingTasks(false);
    }
  }

  useEffect(()=>{
    getTasks();
  },[]);

  const handleSubmit = async() => {
    setIsSubmittingProof(true);
    try {
      console.log('Submitting proof:', { task: selectedTask, proofLink, proofDescription });
      if(!selectedTask || !proofLink ||!proofDescription){
        toast.error("Please fill in all required fields");
        return;
      }
      const res = await axios.post("/api/user",{
        taskId:selectedTask.id,
        walletAddress:address,
        submissionLink:proofLink,
        submissionDescription:proofDescription
      })
      if(res.status == 200){
        toast.success("Proof submitted successfully");
        setIsDialogOpen(false);
        setProofLink('');
        setProofDescription('');
      }
    } catch (error) {
      console.log(error);
      toast.error("failed to submit proof try again");
    } finally {
      setIsSubmittingProof(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold text-white">Available Tasks</h1>
          <Button 
            onClick={getTasks}
            disabled={isLoadingTasks}
            variant="outline" 
            className="border-gray-600 text-black hover:bg-gray-700 hover:text-white"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingTasks ? 'animate-spin' : ''}`} />
            {isLoadingTasks ? 'Loading...' : 'Refresh'}
          </Button>
        </div>
        <p className="text-gray-400">Complete tasks to earn XP and progress through tiers</p>
      </div>

      {isLoadingTasks ? (
        <div className="flex justify-center items-center py-12">
          <p className="text-gray-400">Loading tasks...</p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            taskName={task.title}
            xpReward={task.xp}
            description={task.description}
            onSubmit={() => handleSubmitProof(task)}
          />
        ))}
      </div>
      )}

      {!isLoadingTasks && tasks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No tasks available</p>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-gray-950 border-gray-800 text-white">
          <DialogHeader>
            <DialogTitle>Submit Proof</DialogTitle>
            <DialogDescription className="text-gray-400">
              {selectedTask?.title} - {selectedTask?.xp} XP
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
                disabled={isSubmittingProof}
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
                disabled={isSubmittingProof}
                className="bg-gray-900 border-gray-800 text-white"
                rows={3}
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={isSubmittingProof || !proofLink.trim()}
              className="w-full bg-white text-black hover:bg-gray-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmittingProof ? 'Submitting...' : 'Submit Proof'}</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
