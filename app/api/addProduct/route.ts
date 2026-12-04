import { NextRequest, NextResponse } from "next/server";
import pb, { authenticate } from "@/lib/database";
import { validateProduct } from "@/lib/validate";

// POST /api/addProduct - creates a new product from the JSON body
export async function POST(request: NextRequest) {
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
    const record = await pb.collection("products").create(product);
    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ errors: ["Could not save product"] }, { status: 500 });
  }
}
