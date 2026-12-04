import { NextResponse } from "next/server";
import pb, { authenticate } from "@/lib/database";

export const dynamic = "force-dynamic";

// GET /api/getAll - returns every product in the database
export async function GET() {
  try {
    await authenticate();
    const records = await pb.collection("products").getFullList({ sort: "brand,model" });
    return NextResponse.json(records);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not get products" }, { status: 500 });
  }
}
