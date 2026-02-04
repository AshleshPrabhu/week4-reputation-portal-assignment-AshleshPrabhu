'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Plus, Save } from 'lucide-react';
import { toast } from 'sonner';
import axios from"axios";
import { ABI, CONTRACT_ADDRESS } from '@/lib/contract';
import { useAccount, useChainId, useReadContract } from 'wagmi';
import { useRouter } from 'next/navigation';

interface Task{
    id:number,
    title:string,
    description:string,
    xp:number,
    createdAt:string
}

export default function CreateTask() {
    const [hasTimedOut, setHasTimedOut] = useState(false);
    const [taskForm, setTaskForm] = useState({
        title: '',
        description: '',
        xp: '',
    });
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoadingTasks, setIsLoadingTasks] = useState(false);
    const [isCreatingTask, setIsCreatingTask] = useState(false);
    
    const chainId = useChainId();
    const router = useRouter();
    const {isConnected,address}=useAccount();
    
    if(!isConnected){
        router.push("/");
    }
    useEffect(() => {
    const timer = setTimeout(() => {
        setHasTimedOut(true);
    }, 10000); 

    return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const getTasks = async () => {
            setIsLoadingTasks(true);
            try {
                const res = await axios.get("/api/admin/task");
                console.log("tasks",res);
                setTasks(res?.data?.task || []);
                toast.success("tasks fetched successfully");
            } catch (error) {
                toast.error("failed to fetch tasks");
                console.log(error);
            } finally {
                setIsLoadingTasks(false);
            }
        };

        getTasks();
    }, []);

    const {data:contractData,isLoading,error,isError}=useReadContract({
        address:CONTRACT_ADDRESS,
        abi:ABI,
        functionName:'isValidator',
        args:[address],
        query: { 
            enabled: !!address,
            retry: 3,
            retryDelay: 1000,
        },
    })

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
                        onClick={() => {
                            if (typeof window !== 'undefined') {
                                window.location.reload();
                            }
                        }} 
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

    const isAdmin = contractData;
    if(!isAdmin){
        toast.error("You dont have permission to view the page");
        router.push("/");
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setTaskForm((prev:any) => ({
        ...prev,
        [name]: value
        }));
    };

    const handleSubmit = async(e: React.FormEvent) => {
        setIsCreatingTask(true);
        try {
            e.preventDefault();
            if(!taskForm.title || !taskForm.description ||!taskForm.xp){
                toast.error("please enter all fields");
                return;
            }
            const newTask = {
                id: tasks.length + 1,
                title: taskForm.title,
                description: taskForm.description,
                xp: parseInt(taskForm.xp),
                createdAt: new Date().toISOString().split('T')[0],
            };
            const res = await axios.post("/api/admin",{
                title:taskForm.title,
                description:taskForm.description,
                xp:parseInt(taskForm.xp)
            })
            if(res.status !==201){
                toast.error("Failed to create task");
                return;
            }
            setTasks([...tasks, newTask]);
            setTaskForm({ title: '', description: '', xp: '' });
            toast.success("Task created successfully");
        } catch (error) {
            toast.error("failed to create , please try again");
            console.log(error);
        } finally {
            setIsCreatingTask(false);
        }
    };

    return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Create Tasks</h1>
            <p className="text-gray-400">Create new tasks for members to complete and earn XP</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-gray-950 border border-gray-800 rounded-lg p-6">
            <div className="flex items-center space-x-2 mb-6">
                <Plus className="w-5 h-5 text-yellow-500" />
                <h2 className="text-xl font-semibold text-white">Add New Task</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                <Label htmlFor="title" className="text-gray-300">
                    Task Title *
                </Label>
                <Input
                    id="title"
                    name="title"
                    value={taskForm.title}
                    onChange={handleInputChange}
                    disabled={isCreatingTask}
                    placeholder="Enter task title..."
                    className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500"
                    required
                />
                </div>

                <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-300">
                    Task Description *
                </Label>
                <Textarea
                    id="description"
                    name="description"
                    value={taskForm.description}
                    onChange={handleInputChange}
                    disabled={isCreatingTask}
                    placeholder="Describe what users need to do..."
                    rows={4}
                    className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500 resize-none"
                    required
                />
                </div>

                <div className="space-y-2">
                <Label htmlFor="xp" className="text-gray-300">
                    XP Reward *
                </Label>
                <Input
                    id="xp"
                    name="xp"
                    type="number"
                    min="1"
                    max="1000"
                    value={taskForm.xp}
                    onChange={handleInputChange}
                    disabled={isCreatingTask}
                    placeholder="Enter XP amount..."
                    className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500"
                    required
                />
                </div>

                <Button
                type="submit"
                disabled={isCreatingTask}
                className="w-full bg-yellow-500 text-black hover:bg-yellow-400 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                <Save className="w-4 h-4" />
                <span>{isCreatingTask ? 'Creating...' : 'Create Task'}</span>
                </Button>
            </form>
            </div>

            <div className="bg-gray-950 border border-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Existing Tasks ({tasks.length})</h2>
            
            {isLoadingTasks ? (
                <div className="flex justify-center items-center py-8">
                    <p className="text-gray-400">Loading tasks...</p>
                </div>
            ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {tasks.map((task) => (
                <Card key={task.id} className="bg-gray-900 border-gray-700 p-4">
                    <div className="flex justify-between items-start mb-2">
                    <h3 className="text-white font-medium">{task.title}</h3>
                    <div className="flex items-center space-x-2">
                        <span className="bg-yellow-500 text-black px-2 py-1 rounded text-xs font-semibold">
                        {task.xp} XP
                        </span>
                    </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-2">{task.description}</p>
                    <p className="text-gray-500 text-xs">Created: {task.createdAt}</p>
                </Card>
                ))}
            </div>
            )}
            
            {!isLoadingTasks && tasks.length === 0 && (
                <div className="text-center py-8">
                <p className="text-gray-500">No tasks created yet</p>
                </div>
            )}
            </div>
        </div>
        </main>
    );
}