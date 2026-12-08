"use client"

import { useState, useEffect } from 'react'
import { ThumbsUp, ThumbsDown, MessageSquare, Send } from 'lucide-react'

type Comment = {
  _id: string
  name: string
  comment: string
  _createdAt: string
  likes: number
  dislikes: number
  replies?: {
    _key: string
    name: string
    comment: string
    createdAt: string
  }[]
}

type Props = {
  postId: string
  initialComments: Comment[]
}

export default function CommentSection({ postId, initialComments }: Props) {
  const [comments, setComments] = useState<Comment[]>(initialComments)

  // Fetch live comments on mount to bypass Next.js static page caching
  useEffect(() => {
    fetch(`/api/comments?postId=${postId}`)
      .then(res => res.json())
      .then(data => {
        if (data.comments) {
          setComments(data.comments)
        }
      })
      .catch(err => console.error("Failed to fetch live comments", err))
  }, [postId])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [commentText, setCommentText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyName, setReplyName] = useState('')
  const [replyText, setReplyText] = useState('')
  const [isSubmittingReply, setIsSubmittingReply] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !commentText.trim()) return

    setIsSubmitting(true)
    setSubmitStatus('idle')

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, comment: commentText, postId }),
      })

      if (!res.ok) throw new Error('Failed to submit')

      const data = await res.json()
      
      // Instantly add it to the list since it's auto-approved
      setComments([data.comment, ...comments])

      setSubmitStatus('success')
      setName('')
      setEmail('')
      setCommentText('')
      
    } catch (error) {
      console.error(error)
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVote = async (commentId: string, type: 'like' | 'dislike') => {
    // Optimistic UI update
    setComments(prev => 
      prev.map(c => 
        c._id === commentId 
          ? { ...c, [type === 'like' ? 'likes' : 'dislikes']: (c[type === 'like' ? 'likes' : 'dislikes'] || 0) + 1 }
          : c
      )
    )

    try {
      await fetch('/api/comments/vote', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId, type }),
      })
    } catch (error) {
      console.error('Failed to vote', error)
      // Revert in real app (omitted for brevity)
    }
  }

  const handleReplySubmit = async (e: React.FormEvent, parentId: string) => {
    e.preventDefault()
    if (!replyName.trim() || !replyText.trim()) return

    setIsSubmittingReply(true)

    try {
      const res = await fetch('/api/comments/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parentId, name: replyName, comment: replyText }),
      })

      if (!res.ok) throw new Error('Failed to submit reply')

      const data = await res.json()
      
      // Optimistic update
      setComments(prev => prev.map(c => 
        c._id === parentId 
          ? { ...c, replies: [...(c.replies || []), data.reply] }
          : c
      ))

      setReplyingTo(null)
      setReplyName('')
      setReplyText('')
      
    } catch (error) {
      console.error(error)
      alert('Failed to submit reply.')
    } finally {
      setIsSubmittingReply(false)
    }
  }

  return (
    <div className="mt-24 pt-12 border-t border-border/40">
      <h3 className="text-xl font-semibold text-foreground mb-8">
        Comments ({comments.length})
      </h3>

      {/* Comment Form */}
      <div className="mb-16">
        <form onSubmit={handleSubmit}>
          <div className="flex gap-4">
            {/* Avatar Placeholder */}
            <div className="w-12 h-12 rounded-full bg-muted shrink-0 flex items-center justify-center border border-border mt-1 text-muted-foreground">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
            </div>
            
            <div className="flex-1 space-y-4">
              <textarea
                id="comment"
                required
                rows={4}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full bg-background border border-border/60 p-3 text-foreground focus:outline-none focus:border-primary transition-colors resize-y"
                placeholder="Join the discussion..."
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-background border border-border/60 p-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                  placeholder="Name*"
                />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-background border border-border/60 p-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                  placeholder="Email*"
                />
              </div>
              
              <div className="flex items-center justify-between pt-2">
                <div>
                  {submitStatus === 'success' && <p className="text-sm text-green-600 font-medium">Comment posted!</p>}
                  {submitStatus === 'error' && <p className="text-sm text-red-600 font-medium">Failed to submit comment.</p>}
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-[#12B28B] text-white font-medium hover:bg-[#0f9474] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Comment List */}
      <div className="space-y-8">
        {comments.length === 0 ? (
          <p className="text-muted-foreground text-sm italic">No comments yet. Be the first to share your thoughts!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-muted shrink-0 flex items-center justify-center border border-border mt-1 text-muted-foreground">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="font-semibold text-foreground text-sm">{comment.name}</div>
                  <div className="text-xs text-muted-foreground">
                    • {new Date(comment._createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
                <p className="text-foreground/90 leading-relaxed mb-3 text-sm">
                  {comment.comment}
                </p>
                <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                  <button 
                    onClick={() => handleVote(comment._id, 'like')}
                    className="flex items-center gap-1 hover:text-green-600 transition-colors"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> {comment.likes || 0}
                  </button>
                  <button 
                    onClick={() => handleVote(comment._id, 'dislike')}
                    className="flex items-center gap-1 hover:text-red-600 transition-colors"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" /> {comment.dislikes || 0}
                  </button>
                  <button 
                    onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                    className="hover:text-primary transition-colors ml-2 uppercase tracking-wide"
                  >
                    Reply
                  </button>
                </div>

                {/* Reply Form */}
                {replyingTo === comment._id && (
                  <div className="mt-4 bg-muted/30 p-4 rounded-lg">
                    <form onSubmit={(e) => handleReplySubmit(e, comment._id)} className="space-y-3">
                      <input
                        type="text"
                        required
                        value={replyName}
                        onChange={(e) => setReplyName(e.target.value)}
                        className="w-full text-sm bg-background border border-border/60 p-2 text-foreground focus:outline-none focus:border-primary transition-colors"
                        placeholder="Name*"
                      />
                      <textarea
                        required
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="w-full text-sm bg-background border border-border/60 p-2 text-foreground focus:outline-none focus:border-primary transition-colors resize-y"
                        placeholder="Write a reply..."
                      />
                      <div className="flex justify-end gap-2">
                        <button 
                          type="button" 
                          onClick={() => setReplyingTo(null)}
                          className="px-4 py-1.5 text-xs font-medium hover:text-muted-foreground transition-colors"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          disabled={isSubmittingReply}
                          className="px-4 py-1.5 bg-[#12B28B] text-white text-xs font-medium hover:bg-[#0f9474] transition-colors disabled:opacity-50"
                        >
                          {isSubmittingReply ? 'Posting...' : 'Post Reply'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Nested Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-4 space-y-4 border-l-2 border-border/40 pl-4">
                    {comment.replies.map(reply => (
                      <div key={reply._key} className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted shrink-0 flex items-center justify-center border border-border text-muted-foreground">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="font-semibold text-foreground text-xs">{reply.name}</div>
                            <div className="text-[10px] text-muted-foreground">
                              • {new Date(reply.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                          </div>
                          <p className="text-foreground/90 leading-relaxed text-sm">
                            {reply.comment}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
