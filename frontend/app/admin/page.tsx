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
import { Shield, CheckCircle, XCircle, ExternalLink, Plus } from 'lucide-react';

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

export default function Admin() {
  const handleApprove = (id: number) => {
    console.log('Approving proof:', id);
  };

  const handleReject = (id: number) => {
    console.log('Rejecting proof:', id);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <h1 className="text-3xl font-bold text-white">Validator Dashboard</h1>
        </div>
        <Link href="/admin/create-task">
          <Button className="bg-yellow-500 text-black hover:bg-yellow-400 flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </Button>
        </Link>
      </div>

      <div className="bg-gray-950 border border-gray-800 rounded-lg overflow-hidden">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-xl font-semibold text-white">Pending Proof Requests</h2>
          <p className="text-gray-400 text-sm mt-1">
            Review and validate member task submissions
          </p>
        </div>

        <div className="overflow-x-auto">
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
              {pendingProofs.map((proof) => (
                <TableRow
                  key={proof.id}
                  className="border-gray-800 hover:bg-gray-900/50"
                >
                  <TableCell className="font-mono text-sm text-gray-300">
                    {proof.userAddress.slice(0, 6)}...{proof.userAddress.slice(-4)}
                  </TableCell>
                  <TableCell className="text-white font-medium">{proof.task}</TableCell>
                  <TableCell>
                    <a
                      href={proof.proofLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 flex items-center space-x-1 text-sm"
                    >
                      <span className="max-w-[200px] truncate">{proof.proofLink}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </TableCell>
                  <TableCell>
                    <span className="text-yellow-500 font-semibold">
                      {proof.xpReward} XP
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-400 text-sm">
                    {proof.timestamp}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(proof.id)}
                        className="bg-green-900 hover:bg-green-800 text-green-100 border border-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleReject(proof.id)}
                        variant="outline"
                        className="border-red-900 text-red-400 hover:bg-red-950"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {pendingProofs.length === 0 && (
          <div className="p-12 text-center">
            <p className="text-gray-500">No pending proof requests</p>
          </div>
        )}
      </div>
    </main>
  );
}
