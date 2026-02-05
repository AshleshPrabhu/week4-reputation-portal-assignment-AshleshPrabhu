"use client"

import { useAccount, useWatchContractEvent } from "wagmi"
import { CONTRACT_ADDRESS, ABI } from "@/lib/contract"
import { toast } from "sonner"
import { queryClient } from "./WalletConnect"

export default function EventObserver() {
    const { address } = useAccount()

    useWatchContractEvent({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        eventName: "XPAdded",
        onLogs(logs) {
            logs.forEach((log: any) => {
                if (
                    log.args.user?.toLowerCase() === address?.toLowerCase()
                ) {
                    toast.success("XP updated")
                    queryClient.invalidateQueries()
                }
            })
        },
    })

    useWatchContractEvent({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        eventName: "TierUpgraded",
        onLogs(logs) {
        logs.forEach((log: any) => {
            if (
                log.args.user?.toLowerCase() === address?.toLowerCase()
            ) {
                toast.success("Tier upgraded")
                queryClient.invalidateQueries()
            }
        })
        },
    })

    useWatchContractEvent({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        eventName: "NFTMinted",
        onLogs(logs) {
        logs.forEach((log: any) => {
            if (
                log.args.user?.toLowerCase() === address?.toLowerCase()
            ) {
                toast.success("NFT minted")
                queryClient.invalidateQueries()
            }
        })
        },
    })

    return null
}
