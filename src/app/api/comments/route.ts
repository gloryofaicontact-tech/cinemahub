import { NextResponse } from 'next/server'
import { writeClient } from '@/sanity/lib/write-client'
import { client } from '@/sanity/lib/client'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const postId = searchParams.get('postId')

  if (!postId) return NextResponse.json({ message: 'Missing postId' }, { status: 400 })

  try {
    const query = `*[_type == "comment" && post._ref == $postId && approved == true] | order(_createdAt desc) {
      _id, name, comment, _createdAt, likes, dislikes, replies
    }`
    const comments = await client.fetch(query, { postId }, { next: { revalidate: 60 } })
    return NextResponse.json({ comments }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ message: 'Error fetching comments', error: error.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { name, email, comment, postId } = await req.json()

    if (!name || !comment || !postId) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 })
    }

    // Verify token exists (if it doesn't, writeClient will fail anyway, but good to catch early)
    if (!process.env.SANITY_API_WRITE_TOKEN) {
      console.error('Missing SANITY_API_WRITE_TOKEN in environment variables.')
      return NextResponse.json({ message: 'Server configuration error' }, { status: 500 })
    }

    const newComment = await writeClient.create({
      _type: 'comment',
      name,
      email,
      comment,
      post: {
        _type: 'reference',
        _ref: postId,
      },
      approved: true, // Auto-approve comments
    })

    return NextResponse.json({ message: 'Comment submitted successfully', comment: newComment }, { status: 201 })
  } catch (error: any) {
    console.error('Error submitting comment:', error)
    return NextResponse.json({ message: 'Error submitting comment', error: error.message }, { status: 500 })
  }
}
