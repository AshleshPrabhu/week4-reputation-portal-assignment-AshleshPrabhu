import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req:Request){
    try {
        const{id,status} = await req.json();
        const submission = await prisma.submission.findFirst({
            where:{
                id
            }
        })
        if(!submission){
            return NextResponse.json({message:"invalid submission id"},{status:404});
        }
        await prisma.submission.update({
            where:{
                id
            },
            data:{ 
                status
            }
        })
        return NextResponse.json({message:"submission status updated successfully"},{status:200});


    } catch (error) {
        return NextResponse.json({message:"internal server error"},{status:500});
        
    }
}