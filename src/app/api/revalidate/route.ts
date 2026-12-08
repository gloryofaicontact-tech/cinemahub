import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/slugs";

export async function POST(request: NextRequest) {
  try {
    const { secret, movieId, movieTitle } = await request.json();

    // Validate secret
    if (secret !== process.env.REVALIDATE_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
    }

    if (!movieId || !movieTitle) {
      return NextResponse.json({ message: "Missing movieId or movieTitle" }, { status: 400 });
    }

    const path = `/movie/${slugify(movieTitle, movieId)}`;
    
    // Trigger on-demand revalidation
    revalidatePath(path);

    return NextResponse.json({ revalidated: true, path });
  } catch (err) {
    return NextResponse.json({ message: "Error revalidating", error: err }, { status: 500 });
  }
}
