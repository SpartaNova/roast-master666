import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messages, intensity } = body;

    const apiKey = process.env.OPENROUTER_API_KEY;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://roast-master666.vercel.app',
        'X-Title': 'Roast Master',
      },
      body: JSON.stringify({
        model: 'x-ai/grok-code-fast-1',  // ← 这就是第 29 行！
        messages: [
          {
            role: 'system',
            content: `你是一个专业的毒舌吐槽高手，名叫"吐槽王"。`,
          },
          ...messages,
        ],
      }),
    });

    const data = await response.json();
    return NextResponse.json({
      content: data.choices[0].message.content,
    });

  } catch (error) {
    return NextResponse.json(
      { error: 'Unknown error' },
      { status: 500 }
    );
  }
}
