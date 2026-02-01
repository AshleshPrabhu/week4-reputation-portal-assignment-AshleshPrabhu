import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req:Request){
    try {
        const task = await prisma.task.findMany({});
        return NextResponse.json({task:task||[]},{status:201});
        
    } catch (error) {
        return NextResponse.json({error},{status:400});
        
    }
}