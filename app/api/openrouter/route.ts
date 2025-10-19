import { NextResponse } from 'next/server'

export async function GET() {
  const key = process.env.OPENROUTER_API_KEY

  if (!key) {
    return NextResponse.json({
      ok: false,
      hasKey: false,
      keyLen: 0,
      message: 'Environment variable OPENROUTER_API_KEY not found.',
    })
  }

  return NextResponse.json({
    ok: true,
    hasKey: true,
    keyLen: key.length,
    message: 'API Key is correctly loaded on server!',
  })
}
