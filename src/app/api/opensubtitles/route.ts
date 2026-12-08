import { NextResponse } from "next/server";

export const runtime = "nodejs"; // Using nodejs runtime for better compatibility with external APIs

const BASE_URL = "https://api.opensubtitles.com/api/v1";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Api-Key');

  const API_KEY = process.env.OPENSUBTITLES_API_KEY as string;
  if (!API_KEY) {
    return NextResponse.json({ error: "Missing API Key" }, { status: 500, headers });
  }

  const action = searchParams.get("action") || "search";

  if (action === "search") {
    const imdb_id = searchParams.get("imdb_id") || searchParams.get("imdbId");
    const season_number = searchParams.get("season_number") || searchParams.get("season");
    const episode_number = searchParams.get("episode_number") || searchParams.get("episode");

    if (!imdb_id) {
      return NextResponse.json({ error: "Missing imdb_id" }, { status: 400, headers });
    }

    const numericId = imdb_id.replace(/^tt/, "");
    let searchUrl = `${BASE_URL}/subtitles?imdb_id=${numericId}`;
    if (season_number) searchUrl += `&season_number=${season_number}`;
    if (episode_number) searchUrl += `&episode_number=${episode_number}`;

    try {
      const response = await fetch(searchUrl, {
        headers: {
          "Api-Key": API_KEY,
          "Content-Type": "application/json",
          "User-Agent": "CinemaHub v1.0",
        },
      });
      const data = await response.json();
      return NextResponse.json(data, { status: 200, headers });
    } catch (error: any) {
      return NextResponse.json({ error: "Search failed", details: error.message }, { status: 500, headers });
    }
  }

  return NextResponse.json({ error: "Invalid GET action" }, { status: 400, headers });
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") || "search";
  const resHeaders = new Headers();
  resHeaders.set('Access-Control-Allow-Origin', '*');

  const API_KEY = process.env.OPENSUBTITLES_API_KEY as string;
  if (!API_KEY) {
    return NextResponse.json({ error: "Missing API Key" }, { status: 500, headers: resHeaders });
  }

  if (action === "download") {
    try {
      const body = await request.json();
      const { file_id } = body;

      if (!file_id) {
        return NextResponse.json({ error: "Missing file_id" }, { status: 400, headers: resHeaders });
      }

      const response = await fetch(`${BASE_URL}/download`, {
        method: "POST",
        headers: {
          "Api-Key": API_KEY,
          "Content-Type": "application/json",
          "User-Agent": "CinemaHub v1.0",
        },
        body: JSON.stringify({ file_id: Number(file_id) }), // Ensure file_id is a number
      });

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await response.json();
        // Return the exact status code from the provider (401, 403, 429, etc.)
        return NextResponse.json(data, { status: response.status, headers: resHeaders });
      } else {
        const text = await response.text();
        return NextResponse.json({ 
          error: "Provider error", 
          status: response.status, 
          message: text.slice(0, 100) 
        }, { status: response.status, headers: resHeaders });
      }
    } catch (error: any) {
      return NextResponse.json({ error: "Proxy failure", details: error.message }, { status: 500, headers: resHeaders });
    }
  }

  return NextResponse.json({ error: "Invalid POST action" }, { status: 400, headers: resHeaders });
}

export async function OPTIONS() {
  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Api-Key');
  return new NextResponse(null, { status: 200, headers });
}
