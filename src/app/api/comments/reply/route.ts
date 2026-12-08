import { NextResponse } from 'next/server'
import { writeClient } from '@/sanity/lib/write-client'
import { randomBytes } from 'crypto'

export async function POST(req: Request) {
  try {
    const { parentId, name, comment } = await req.json()

    if (!parentId || !name || !comment) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 })
    }

    if (!process.env.SANITY_API_WRITE_TOKEN) {
      return NextResponse.json({ message: 'Server configuration error' }, { status: 500 })
    }

    // Generate a random key for the array item (Sanity requires _key for objects in arrays)
    const _key = randomBytes(8).toString('hex')

    const newReply = {
      _key,
      name,
      comment,
      createdAt: new Date().toISOString(),
    }

    const updatedComment = await writeClient
      .patch(parentId)
      .setIfMissing({ replies: [] })
      .append('replies', [newReply])
      .commit()

    return NextResponse.json({ message: 'Reply submitted successfully', reply: newReply, updatedComment }, { status: 201 })
  } catch (error: any) {
    console.error('Error submitting reply:', error)
    return NextResponse.json({ message: 'Error submitting reply', error: error.message }, { status: 500 })
  }
}
