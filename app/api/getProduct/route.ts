import { NextRequest, NextResponse } from "next/server";
import pb, { authenticate } from "@/lib/database";

export const dynamic = "force-dynamic";

// GET /api/getProduct?id=xxx - returns one product
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    await authenticate();
    const record = await pb.collection("products").getOne(id);
    return NextResponse.json(record);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
}
