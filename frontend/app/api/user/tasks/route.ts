import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req:Request){
    try {
        const {walletAddress} = await req.json();
        if(!walletAddress){
            return NextResponse.json({message:"Invalid data"}, {status:400});
        }
        const tasks = await prisma.task.findMany({
            include:{
                submissions:{
                    where:{
                        walletAddress
                    },
                    orderBy:{
                        submittedAt:"asc"
                    },
                    take:1
                }
            }
        });
        return NextResponse.json({tasks:tasks||[]}, {status:200});
    } catch (error) {
        return NextResponse.json({message:"Internal Server Error"}, {status:500});
        
    }
}