import { NextResponse } from 'next/server'
import { writeClient } from '@/sanity/lib/write-client'

export async function PATCH(req: Request) {
  try {
    const { commentId, type } = await req.json()

    if (!commentId || !type || (type !== 'like' && type !== 'dislike')) {
      return NextResponse.json({ message: 'Invalid request' }, { status: 400 })
    }

    if (!process.env.SANITY_API_WRITE_TOKEN) {
      return NextResponse.json({ message: 'Server configuration error' }, { status: 500 })
    }

    // Increment either likes or dislikes by 1
    const updatedComment = await writeClient
      .patch(commentId)
      .setIfMissing({ likes: 0, dislikes: 0 })
      .inc({ [type === 'like' ? 'likes' : 'dislikes']: 1 })
      .commit()

    return NextResponse.json({ message: 'Vote recorded', comment: updatedComment }, { status: 200 })
  } catch (error: any) {
    console.error('Error recording vote:', error)
    return NextResponse.json({ message: 'Error recording vote', error: error.message }, { status: 500 })
  }
}
