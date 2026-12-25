import connectDB from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        await connectDB()
        console.log("DB Connected")

        return NextResponse.json({status:200}, {message:"Connected"})
        
    } catch (error) {
        console.log(error)
        
    }
    
}