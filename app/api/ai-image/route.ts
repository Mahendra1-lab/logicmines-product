// app/api/ai-image/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const prompt = req.nextUrl.searchParams.get('prompt') || '';
  const width = req.nextUrl.searchParams.get('width') || '800';
  const height = req.nextUrl.searchParams.get('height') || '600';

  // Prompt empty ho toh error return karo
  if (!prompt.trim()) {
    return NextResponse.json({ error: 'Prompt required' }, { status: 400 });
  }

  const encoded = encodeURIComponent(prompt.trim());
  const url = `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}`;

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MyApp/1.0)',
      },
      // 15 second timeout
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      console.error(`Pollinations error: ${res.status} ${res.statusText}`);
      return NextResponse.json(
        { error: `Image generation failed: ${res.status}` },
        { status: 502 },
      );
    }

    const buffer = await res.arrayBuffer();
    const contentType = res.headers.get('Content-Type') || 'image/jpeg';

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err: any) {
    console.error('Pollinations fetch error:', err.message);
    return NextResponse.json(
      { error: 'Image generation timeout or service unavailable' },
      { status: 504 },
    );
  }
}
