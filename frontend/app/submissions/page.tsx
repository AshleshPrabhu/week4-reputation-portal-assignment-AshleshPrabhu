'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import TierBadge from '@/components/TierBadge';
import { 
    ExternalLink, 
    Calendar,
    CheckCircle, 
    XCircle, 
    Search,
    Filter,
    AlertCircle
} from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

const submissions = [
    {
        id: 1,
        taskTitle: 'Follow on Twitter',
        walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        submissionLink: 'https://twitter.com/user/status/123456',
        submissionDescription: 'Followed and retweeted the pinned post',
        status: 'Approved',
        xpReward: 50,
        submittedAt: '2024-01-15 10:30 AM',
        tier: 'Silver' as const,
    },
    {
        id: 2,
        taskTitle: 'Join Discord',
        walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        submissionLink: 'https://discord.com/channels/123456',
        submissionDescription: 'Joined discord and introduced myself in welcome channel',
        status: 'Pending',
        xpReward: 100,
        submittedAt: '2024-01-15 11:15 AM',
        tier: 'Silver' as const,
    },
    {
        id: 3,
        taskTitle: 'Create Content',
        walletAddress: '0x8Ba1f109551bD432803012645Ac136ddd64DBA72',
        submissionLink: 'https://medium.com/@user/article',
        submissionDescription: 'Created a detailed article about the platform benefits',
        status: 'Approved',
        xpReward: 150,
        submittedAt: '2024-01-15 02:45 PM',
        tier: 'Gold' as const,
    },
    {
        id: 4,
        taskTitle: 'Complete Profile',
        walletAddress: '0x9C2A1D0a4c6E3B5F7D8E9A0B1C2D3E4F5A6B7C8D',
        submissionLink: 'Profile completed',
        submissionDescription: 'Updated bio and added social links',
        status: 'Rejected',
        xpReward: 75,
        submittedAt: '2024-01-15 03:20 PM',
        tier: 'Bronze' as const,
    },
    {
        id: 5,
        taskTitle: 'Refer a Friend',
        walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        submissionLink: 'Referral code: REF123',
        submissionDescription: 'Successfully referred 2 new members',
        status: 'Pending',
        xpReward: 200,
        submittedAt: '2024-01-15 04:10 PM',
        tier: 'Silver' as const,
    },
];

export default function Submissions() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [tierFilter, setTierFilter] = useState('all');

    const filteredSubmissions = submissions.filter((submission) => {
        const matchesSearch = 
        submission.taskTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.walletAddress.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || submission.status.toLowerCase() === statusFilter;
        const matchesTier = tierFilter === 'all' || submission.tier.toLowerCase() === tierFilter;

        return matchesSearch && matchesStatus && matchesTier;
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
            <h1 className="text-3xl font-bold text-white mb-2">User Submissions</h1>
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
            </Select>

            <Select value={tierFilter} onValueChange={setTierFilter}>
                <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                <SelectValue placeholder="Filter by tier" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="bronze">Bronze</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
                </SelectContent>
            </Select>

            <div className="flex items-center text-gray-400 text-sm">
                <Filter className="w-4 h-4 mr-2" />
                Showing {filteredSubmissions.length} of {submissions.length}
            </div>
            </div>
        </div>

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
                <TierBadge tier={submission.tier} size="sm" />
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

        {filteredSubmissions.length === 0 && (
            <div className="bg-gray-950 border border-gray-800 rounded-lg p-12 text-center">
            <AlertCircle className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500">No submissions found matching your filters</p>
            </div>
        )}

        </main>
    );
}