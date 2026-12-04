import { NextRequest, NextResponse } from "next/server";
import pb, { authenticate } from "@/lib/database";

// DELETE /api/deleteProduct?id=xxx - removes a product
export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    await authenticate();
    await pb.collection("products").delete(id);
    return NextResponse.json({ deleted: id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not delete product" }, { status: 500 });
  }
}
