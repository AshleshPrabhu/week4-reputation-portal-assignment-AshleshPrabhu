import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { walletAddress } = await req.json();

        if (!walletAddress) {
            return NextResponse.json(
                { message: "Wallet address is required" },
                { status: 400 }
            );
        }

        const submissions = await prisma.submission.findMany({
            where: {
                walletAddress,
            },
            include: {
                task: true,
            },
            orderBy: {
                submittedAt: "desc",
            },
        });

        return NextResponse.json(
            { submissions },
            { status: 200 }
        );
    } catch (error) {
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
