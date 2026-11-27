import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const payload = await getPayloadClient()
    await payload.find({ collection: 'brands', limit: 1 })
    return NextResponse.json(
      { status: 'ok', service: 'autospot-gt-web', timestamp: new Date().toISOString() },
      { status: 200 },
    )
  } catch (error) {
    return NextResponse.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'Database connection error',
      },
      { status: 503 },
    )
  }
}
