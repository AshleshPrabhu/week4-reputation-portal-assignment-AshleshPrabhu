"use client"
import * as React from 'react'
import { Connector, useConnect, useAccount, useDisconnect } from 'wagmi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Wallet, Check, Loader2, ExternalLink, LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface WalletOptionProps {
    children: React.ReactNode;
}

export function WalletOptions({ children }: WalletOptionProps) {
    const { connectors, connect, isPending, error } = useConnect()
    const { isConnected, address } = useAccount()
    const { disconnect } = useDisconnect()
    const [isOpen, setIsOpen] = React.useState(false)
    const [isConnecting, setIsConnecting] = React.useState(false)
    const [pendingConnector, setPendingConnector] = React.useState<string | null>(null)
    const router = useRouter();

    const handleConnect = async (connector: Connector) => {
        try {
            setIsConnecting(true)
            setPendingConnector(connector.name)
            await connect({ connector })
        } catch (err) {
            setIsConnecting(false)
            setPendingConnector(null)
            toast.error(`Failed to connect to ${connector.name}`)
        }
    }

    React.useEffect(() => {
        if (isConnected && address && isConnecting && pendingConnector) {
            setIsOpen(false)
            setIsConnecting(false)
            toast.success(`Connected to ${pendingConnector}`)
            setPendingConnector(null)
            router.push('/dashboard')
        }
    }, [isConnected, address, isConnecting, pendingConnector, router])

    const handleDisconnect = () => {
        disconnect()
        toast.info('Wallet disconnected')
    }

    const getConnectorIcon = (connectorName: string) => {
        switch (connectorName.toLowerCase()) {
            case 'metamask':
                return (
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-200">
                        <svg className="w-5 h-5 text-white" viewBox="0 0 318.6 318.6" fill="currentColor">
                        <path d="M274.1 35.5l-99.5 73.9L193 65.8z" fill="#e2761b" stroke="#e2761b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.94"/>
                        <path d="m44.4 35.5 98.7 74.6-17.5-44.3z" fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.94"/>
                        <path d="m238.3 206.8-26.5 40.6 56.7 15.6 16.3-55.3z" fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.94"/>
                        <path d="m33.9 207.7 16.2 55.3 56.7-15.6-26.5-40.6z" fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.94"/>
                        <path d="m103.6 138.2-15.8 23.9 56.3 2.5-1.9-60.6z" fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.94"/>
                        <path d="m214.9 138.2-39-34.8-1.3 61.2 56.2-2.5z" fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.94"/>
                        <path d="m106.8 247.4 33.8-16.5-29.2-22.8z" fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.94"/>
                        <path d="m177.9 230.9 33.9 16.5-4.7-39.3z" fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.94"/>
                        </svg>
                    </div>
                );
            case 'walletconnect':
                return (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-200">
                        <svg className="w-5 h-5 text-white" viewBox="0 0 480 332" fill="currentColor">
                        <path d="M126.613 93.9842C181.563 39.2969 270.781 39.2969 325.731 93.9842L334.226 102.431C337.068 105.251 337.068 109.884 334.226 112.705L305.785 140.909C304.364 142.319 302.088 142.319 300.667 140.909L289.507 129.816C256.189 96.6579 200.156 96.6579 166.838 129.816L154.87 141.721C153.449 143.131 151.173 143.131 149.752 141.721L121.311 113.517C118.469 110.696 118.469 106.063 121.311 103.243L126.613 93.9842ZM368.539 144.234L394.33 169.831C397.172 172.652 397.172 177.285 394.33 180.105L274.909 298.684C272.067 301.504 267.397 301.504 264.555 298.684C264.555 298.684 264.555 298.684 264.554 298.684L191.062 225.316C190.352 224.608 189.155 224.608 188.445 225.316C188.445 225.316 188.445 225.316 188.444 225.316L114.952 298.684C112.11 301.504 107.44 301.504 104.598 298.684C104.598 298.684 104.598 298.684 104.597 298.684L-14.8237 180.105C-17.6657 177.285 -17.6657 172.652 -14.8237 169.831L10.9673 144.234C13.8093 141.413 18.4799 141.413 21.3219 144.234L94.8137 217.602C95.5236 218.31 96.7209 218.31 97.4308 217.602C97.4308 217.602 97.4308 217.602 97.4309 217.602L170.923 144.234C173.765 141.413 178.435 141.413 181.277 144.234C181.277 144.234 181.277 144.234 181.278 144.234L254.77 217.602C255.48 218.31 256.677 218.31 257.387 217.602L330.879 144.234C333.721 141.413 338.391 141.413 341.233 144.234L368.539 144.234Z"/>
                        </svg>
                    </div>
                );
            case 'brave wallet':
                return (
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-200">
                        <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L3.09 8.26L4 21L12 18L20 21L20.91 8.26L12 2Z"/>
                        </svg>
                    </div>
                );
            case 'coinbase wallet':
                return (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-200">
                        <svg className="w-5 h-5 text-white" viewBox="0 0 1024 1024" fill="currentColor">
                        <path d="M512 0C229.12 0 0 229.12 0 512s229.12 512 512 512 512-229.12 512-512S794.88 0 512 0zm0 692c-99.41 0-180-80.59-180-180s80.59-180 180-180 180 80.59 180 180-80.59 180-180 180z"/>
                        </svg>
                    </div>
                );
            default:
                return (
                    <div className="w-8 h-8 bg-gradient-to-br from-gray-500 to-gray-700 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-200">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                );
        }
    };

    if (isConnected && address) {
        return (
        <div className="flex items-center space-x-3">
            <Button className="bg-green-500/10 text-green-400 border-green-500/20">
                <Check className="w-3 h-3 mr-1" />
                Connected
            </Button>
            <Button 
                className="font-mono text-xs border border-gray-300"
                onClick={() => navigator.clipboard.writeText(address)}
            >
            {`${address.slice(0, 6)}...${address.slice(-4)}`}
            </Button>
            <Button 
            onClick={handleDisconnect}
            className="text-red-400 hover:text-red-300 border border-red-400"
            >
            <LogOut className="w-4 h-4" />
            </Button>
        </div>
        )
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
            {children}
        </DialogTrigger>
        <DialogContent className="sm:max-w-md bg-gray-900 border-gray-800">
            <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-white">
                <Wallet className="w-5 h-5" />
                <span>Connect Wallet</span>
            </DialogTitle>
            <DialogDescription className="text-gray-400">
                Choose your preferred wallet to connect to the Reputation Portal
            </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
            {connectors.map((connector) => {
                const isLoading = isPending || (isConnecting && pendingConnector === connector.name)
                
                return (
                <Card 
                    key={connector.uid} 
                    className="transition-all duration-200 hover:bg-gray-800/50 cursor-pointer border-gray-700 bg-gray-800/30"
                    onClick={() => handleConnect(connector)}
                >
                    <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center space-x-3">
                        <div className="text-2xl">
                        {getConnectorIcon(connector.name)}
                        </div>
                        <div>
                        <CardTitle className="text-sm font-medium text-white">
                            {connector.name}
                        </CardTitle>
                        </div>
                    </div>
                    
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                    ) : (
                        <ExternalLink className="w-4 h-4 text-gray-400" />
                    )}
                    </CardContent>
                </Card>
                )
            })}
            </div>
            
            {error && (
            <div className="rounded-md bg-red-500/10 border border-red-500/20 p-3">
                <p className="text-sm text-red-400">
                Connection failed: {error.message}
                </p>
            </div>
            )}
            
            <div className="text-xs text-gray-500 text-center">
            New to Ethereum wallets?{' '}
            <a 
                href="https://ethereum.org/en/wallets/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-blue-400 hover:text-blue-300 underline"
            >
                Learn more
            </a>
            </div>
        </DialogContent>
        </Dialog>
    )
}