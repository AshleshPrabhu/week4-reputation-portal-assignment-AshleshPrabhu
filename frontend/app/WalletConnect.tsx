"use client"
import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { config } from './config'
import { toast } from 'sonner'
import EventListener from './EventListener'

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 3,
            retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
            staleTime: 5 * 60 * 1000,
        },
        mutations: {
            onError: (error: any) => {
                toast.error(error?.message || 'An error occurred')
            },
        },
    },
})

interface WalletConnectProps {
    children: React.ReactNode
}

const WalletConnect: React.FC<WalletConnectProps> = ({ children }) => {
    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                <EventListener/>
                {children}
            </QueryClientProvider>
        </WagmiProvider>
    )
}

export default WalletConnect