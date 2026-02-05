'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import TierBadge from '@/components/TierBadge';
import { 
    ExternalLink, 
    Calendar,
    CheckCircle, 
    XCircle, 
    Search,
    Filter,
    AlertCircle,
    RefreshCw
} from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import axios from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import {useAccount} from 'wagmi'

type Submission = {
    id: number;
    taskTitle: string;
    walletAddress: string;
    submissionLink: string;
    submissionDescription: string;
    status: string;
    xpReward: number;
    submittedAt: string;
};

type SubmissionElement = {
    id: number;
    task: {
        title: string;
    };
    submissionLink: string;
    submissionDescription?: string;
    status: string;
    xp: number;
    submittedAt: string;
};

export default function Submissions() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [tierFilter, setTierFilter] = useState('all');
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
    const { isConnected,address } = useAccount();
    const router = useRouter();

    useEffect(() => {
        if (!isConnected) {
            setSubmissions([]); 
            router.push('/');
        }
    }, [isConnected, router]);

    const getSubmissions = async()=>{
        setIsLoadingSubmissions(true);
        try {
            const res = await axios.post("/api/user/submissions",{walletAddress:address});
            if(res.status == 200){
                console.log("user submissions",res.data.submissions);
                const submissionsArr: SubmissionElement[] = res.data.submissions;
                const newSubmissions: Submission[] = submissionsArr.map((element: SubmissionElement) => ({
                    id: element.id,
                    taskTitle: element.task.title,
                    walletAddress:address as string,
                    submissionLink: element.submissionLink,
                    submissionDescription: element.submissionDescription || "",
                    status: element.status,
                    xpReward: element.xp,
                    submittedAt: element.submittedAt,
                }));
                setSubmissions(newSubmissions); // Replace instead of append
                toast.success("fetched submissions successfuly");
            }
            
        } catch (error) {
            toast.error("failed to fetch submissions");
            console.log(error);            
        } finally {
            setIsLoadingSubmissions(false);
        }
    }

    useEffect(()=>{
        if(isConnected && address){
            getSubmissions();
        }
    },[isConnected, address])


    const filteredSubmissions = submissions.filter((submission) => {
        const matchesSearch = 
        submission.taskTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.walletAddress.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || submission.status.toLowerCase() === statusFilter;
        // const matchesTier = tierFilter === 'all' || submission.tier.toLowerCase() === tierFilter;

        return matchesSearch && matchesStatus ;
    });

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Approved':
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 'Rejected':
                return <XCircle className="w-4 h-4 text-red-500" />;
            case 'Pending':
                return <AlertCircle className="w-4 h-4 text-yellow-500" />;
            default:
                return null;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved':
                return 'text-green-500 bg-green-950 border-green-900';
            case 'Rejected':
                return 'text-red-500 bg-red-950 border-red-900';
            case 'Pending':
                return 'text-yellow-500 bg-yellow-950 border-yellow-900';
            default:
                return 'text-gray-500 bg-gray-950 border-gray-900';
        }
    };

    return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
                <h1 className="text-3xl font-bold text-white">User Submissions</h1>
                <Button 
                    onClick={getSubmissions}
                    disabled={isLoadingSubmissions}
                    variant="outline" 
                    className="border-gray-600 text-black hover:bg-gray-700 hover:text-white"
                >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingSubmissions ? 'animate-spin' : ''}`} />
                    {isLoadingSubmissions ? 'Loading...' : 'Refresh'}
                </Button>
            </div>
            <p className="text-gray-400">View all task submissions from community members</p>
        </div>

        <div className="bg-gray-950 border border-gray-800 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                <Input
                placeholder="Search by task or wallet..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-900 border-gray-700 text-white placeholder:text-gray-500"
                />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
            </Select>

            <Select value={tierFilter} onValueChange={setTierFilter}>
                <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                <SelectValue placeholder="Filter by tier" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="Bronze">Bronze</SelectItem>
                <SelectItem value="Silver">Silver</SelectItem>
                <SelectItem value="Gold">Gold</SelectItem>
                </SelectContent>
            </Select>

            <div className="flex items-center text-gray-400 text-sm">
                <Filter className="w-4 h-4 mr-2" />
                Showing {filteredSubmissions.length} of {submissions.length}
            </div>
            </div>
        </div>

        {isLoadingSubmissions ? (
            <div className="flex justify-center items-center py-12">
                <p className="text-gray-400">Loading submissions...</p>
            </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredSubmissions.map((submission) => (
            <Card key={submission.id} className="bg-gray-950 border-gray-800 p-6">
                <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                    <h3 className="text-white font-semibold">{submission.taskTitle}</h3>
                    <div className={`px-2 py-1 rounded-full border text-xs font-medium flex items-center space-x-1 ${getStatusColor(submission.status)}`}>
                    {getStatusIcon(submission.status)}
                    <span>{submission.status}</span>
                    </div>
                </div>
                {/* <TierBadge tier={submission.tier as "Bronze" | "Silver" |"Gold"} size="sm" /> */}
                </div>

                <div className="space-y-3">
                <div>
                    <p className="text-gray-400 text-xs mb-1">Wallet Address</p>
                    <p className="text-gray-300 text-sm font-mono">
                    {submission.walletAddress.slice(0, 8)}...{submission.walletAddress.slice(-6)}
                    </p>
                </div>

                <div>
                    <p className="text-gray-400 text-xs mb-1">Submission Link</p>
                    <a
                    href={submission.submissionLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 flex items-center space-x-1 text-sm"
                    >
                    <span className="truncate">{submission.submissionLink}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </a>
                </div>

                {submission.submissionDescription && (
                    <div>
                    <p className="text-gray-400 text-xs mb-1">Description</p>
                    <p className="text-gray-300 text-sm">{submission.submissionDescription}</p>
                    </div>
                )}

                <div className="flex justify-between items-center pt-2 border-t border-gray-800">
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{submission.submittedAt}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <span className="text-yellow-500 font-semibold">{submission.xpReward} XP</span>
                    </div>
                    </div>
                </div>
                </div>
            </Card>
            ))}
        </div>
        )}

        {!isLoadingSubmissions && filteredSubmissions.length === 0 && (
            <div className="bg-gray-950 border border-gray-800 rounded-lg p-12 text-center">
            <AlertCircle className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500">No submissions found matching your filters</p>
            </div>
        )}

        </main>
    );
}