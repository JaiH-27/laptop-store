import { NextRequest, NextResponse } from "next/server";
import pb, { authenticate } from "@/lib/database";
import { validateProduct } from "@/lib/validate";

// PUT /api/updateProduct?id=xxx - updates an existing product
export async function PUT(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ errors: ["Missing id"] }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Invalid JSON"] }, { status: 400 });
  }

  const { valid, errors, product } = validateProduct(body);
  if (!valid) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  try {
    await authenticate();
    const record = await pb.collection("products").update(id, product);
    return NextResponse.json(record);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ errors: ["Could not update product"] }, { status: 500 });
  }
}
