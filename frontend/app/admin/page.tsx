'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CheckCircle, XCircle, ExternalLink, Plus, RefreshCw } from 'lucide-react';
import { useAccount, useChainId, useReadContract, useWriteContract } from 'wagmi';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ABI, CONTRACT_ADDRESS } from '@/lib/contract';
import { toast } from 'sonner';
import axios from 'axios';

const pendingProofs = [
  {
    id: 1,
    userAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    task: 'Follow on Twitter',
    proofLink: 'https://twitter.com/user/status/123456',
    xpReward: 50,
    timestamp: '2024-01-15 10:30 AM',
  },
  {
    id: 2,
    userAddress: '0x8Ba1f109551bD432803012645Ac136ddd64DBA72',
    task: 'Join Discord',
    proofLink: 'https://discord.com/channels/123456',
    xpReward: 100,
    timestamp: '2024-01-15 11:15 AM',
  },
  {
    id: 3,
    userAddress: '0x9C2A1D0a4c6E3B5F7D8E9A0B1C2D3E4F5A6B7C8D',
    task: 'Create Content',
    proofLink: 'https://medium.com/@user/article',
    xpReward: 150,
    timestamp: '2024-01-15 02:45 PM',
  },
  {
    id: 4,
    userAddress: '0x3F5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE',
    task: 'Refer a Friend',
    proofLink: 'Referral code: REF123',
    xpReward: 200,
    timestamp: '2024-01-15 03:20 PM',
  },
];

interface Submission{
  id:number,
  taskId:number,
  task:{
    id:number,
    title:string,
    description:string,
    xp:number
  },
  submissionLink:string,
  submissionDescription:string,
  status:string,
  submittedAt:string,
  walletAddress:string
}

export default function Admin() {
  const [hasTimedOut, setHasTimedOut] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
  const [processingSubmissions, setProcessingSubmissions] = useState<Set<number>>(new Set());
  const chainId = useChainId();
  const router = useRouter();
  const {isConnected,address}=useAccount();
  const {writeContractAsync} = useWriteContract();
  const {data:contractData,isLoading,error,isError}=useReadContract({
    address:CONTRACT_ADDRESS,
    abi:ABI,
    functionName:'isValidator',
    args:[address],
    query: { 
      enabled: !!address && isConnected,
      retry: 3,
      retryDelay: 1000,
    },
  })

  const getSubmissions = async()=>{
    setIsLoadingSubmissions(true);
    try {
      const res = await axios.get("/api/admin");
      if(res.status==200){
        toast.success("fetched submissions successfully");
        setSubmissions(res.data.submissions)
      }
    } catch (error) {
      console.log(error)
      toast.error("error when fetching submissions");
    } finally {
      setIsLoadingSubmissions(false);
    }
  }

  useEffect(() => {
    if(!isConnected){
      router.push("/");
      return;
    }
  }, [isConnected, router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHasTimedOut(true);
    }, 10000); 
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(()=>{
    if(contractData && !isLoading && !isError && isConnected){
      getSubmissions();
    }
  },[contractData,isError,isLoading,isConnected])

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
    toast.error("You dont have permission to view the page");
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center text-yellow-400">
          <p>Access Denied</p>
          <p className="text-sm mt-2">You are not validated as an admin</p>
        </div>
      </main>
    );
  }

  const isAdmin = contractData;
  if(!isAdmin){
    toast.error("You dont have permission to view the page");
    router.push("/");
    return null;
  }

  const awardXP =async(user: string, xp: number) =>{
    try {
      await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "addXP",
        args: [user, BigInt(xp)],
      });
    } catch (error) {
      console.log(error)
    }
  }



  const handleApprove = async(id: number,userAddress:string,xp:number) => {
    setProcessingSubmissions(prev => new Set(Array.from(prev).concat(id)));
    try {
      const res = await axios.post("/api/admin/judge",{
        id,
        status:'Approved'
      })
      if(res.status==200){
        toast.success("Submission approved successfully");
        console.log(userAddress)
        await awardXP(userAddress,xp);
        getSubmissions();
      }
  
    } catch (error) {
      console.log(error);
      toast.error("error when approving submission");
    } finally {
      setProcessingSubmissions(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const handleReject = async(id: number,userAddress:string,xp:number) => {
    setProcessingSubmissions(prev => new Set(Array.from(prev).concat(id)));
    try {
      const res = await axios.post("/api/admin/judge",{
        id,
        status:'Rejected'
      });
      if(res.status==200){
        toast.success("submission rejected successfully");
        getSubmissions();
      }
      
    } catch (error) {
      console.log(error);
      toast.error("failed to reject the submission");
      
    } finally {
      setProcessingSubmissions(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Validator Dashboard</h1>
        <div className="flex gap-2">
          <Button 
            onClick={getSubmissions}
            disabled={isLoadingSubmissions}
            variant="outline" 
            className="border-gray-600 text-black hover:bg-gray-700 hover:text-white"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingSubmissions ? 'animate-spin' : ''}`} />
            {isLoadingSubmissions ? 'Loading...' : 'Refresh'}
          </Button>
          <Link href="/admin/create-task">
            <Button className="bg-yellow-500 text-black hover:bg-yellow-400 flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-gray-950 border border-gray-800 rounded-lg overflow-hidden">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-xl font-semibold text-white">Pending Proof Requests</h2>
          <p className="text-gray-400 text-sm mt-1">
            Review and validate member task submissions
          </p>
        </div>

        <div className="overflow-x-auto">
          {isLoadingSubmissions ? (
            <div className="p-12 text-center">
              <p className="text-gray-400">Loading submissions...</p>
            </div>
          ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-gray-800 hover:bg-transparent">
                <TableHead className="text-gray-400">User Address</TableHead>
                <TableHead className="text-gray-400">Task</TableHead>
                <TableHead className="text-gray-400">Proof Link</TableHead>
                <TableHead className="text-gray-400">XP Reward</TableHead>
                <TableHead className="text-gray-400">Timestamp</TableHead>
                <TableHead className="text-gray-400 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.map((proof) => (
                <TableRow
                  key={proof.id}
                  className="border-gray-800 hover:bg-gray-900/50"
                >
                  <TableCell className="font-mono text-sm text-gray-300">
                    {proof.walletAddress?.slice(0, 6)}...{proof.walletAddress?.slice(-4)}
                  </TableCell>
                  <TableCell className="text-white font-medium">{proof.task.title}</TableCell>
                  <TableCell>
                    <a
                      href={proof.submissionLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 flex items-center space-x-1 text-sm"
                    >
                      <span className="max-w-[200px] truncate">{proof.submissionLink}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </TableCell>
                  <TableCell>
                    <span className="text-yellow-500 font-semibold">
                      {proof.task.xp} XP
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-400 text-sm">
                    {proof.submittedAt}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(proof.id,proof.walletAddress,proof.task.xp)}
                        disabled={processingSubmissions.has(proof.id)}
                        className="bg-green-900 hover:bg-green-800 text-green-100 border border-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        {processingSubmissions.has(proof.id) ? 'Processing...' : 'Approve'}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleReject(proof.id,proof.walletAddress,proof.task.xp)}
                        disabled={processingSubmissions.has(proof.id)}
                        variant="outline"
                        className="border-red-900 text-red-400 hover:bg-red-950 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        {processingSubmissions.has(proof.id) ? 'Processing...' : 'Reject'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          )}
        </div>

        {!isLoadingSubmissions && submissions.length === 0 && (
          <div className="p-12 text-center">
            <p className="text-gray-500">No pending proof requests</p>
          </div>
        )}
      </div>
    </main>
  );
}
