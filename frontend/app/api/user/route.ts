import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const {
            taskId,
            walletAddress,
            submissionLink,
            submissionDescription,
        } = await req.json();

        if (!taskId || !walletAddress || !submissionLink) {
            return NextResponse.json(
                { message: "Invalid data" },
                { status: 400 }
            );
        }

        const existing = await prisma.submission.findFirst({
            where: {
                taskId: Number(taskId),
                walletAddress,
                status: "Pending",
            },
        });

        if (existing) {
            return NextResponse.json(
                { message: "You already submitted this task (pending)" },
                { status: 400 }
            );
        }

        const submission = await prisma.submission.create({
            data: {
                taskId: Number(taskId),
                walletAddress,
                submissionLink,
                submissionDescription: submissionDescription ?? null,
            },
        });

        return NextResponse.json(
            { message: "Submitted successfully", submission },
            { status: 200 }
        );
    } catch (error) {
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
