import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { title, description, xp } = await req.json();

        if (!title || !description || !xp) {
            return NextResponse.json(
                { message: "Invalid data" },
                { status: 400 }
            );
        }

        const task = await prisma.task.create({
            data: {
                title,
                description,
                xp: Number(xp),
            },
        });

        return NextResponse.json(
            { message: "Task created successfully", task },
            { status: 201 }
        );
    } catch (error) {
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}


export async function GET() {
    try {
        const submissions = await prisma.submission.findMany({
            where: {
                status: "Pending",
            },
            include: {
                task: true,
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
