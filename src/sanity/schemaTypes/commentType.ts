import { defineField, defineType } from 'sanity'
import { MessageSquare } from 'lucide-react'

export const commentType = defineType({
  name: 'comment',
  title: 'Comment',
  type: 'document',
  icon: MessageSquare as any,
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      title: 'Name',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'email',
      type: 'string',
      title: 'Email',
      description: 'Optional. Not shown on the website.',
    }),
    defineField({
      name: 'comment',
      type: 'text',
      title: 'Comment',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'post',
      type: 'reference',
      title: 'Post',
      to: [{ type: 'post' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'approved',
      type: 'boolean',
      title: 'Approved',
      description: 'Comments will not show on the site without approval',
      initialValue: true,
    }),
    defineField({
      name: 'likes',
      type: 'number',
      title: 'Likes',
      initialValue: 0,
      readOnly: true,
    }),
    defineField({
      name: 'dislikes',
      type: 'number',
      title: 'Dislikes',
      initialValue: 0,
      readOnly: true,
    }),
    defineField({
      name: 'replies',
      title: 'Replies',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'reply',
          fields: [
            { name: 'name', type: 'string', title: 'Name', validation: (Rule) => Rule.required() },
            { name: 'comment', type: 'text', title: 'Comment', validation: (Rule) => Rule.required() },
            { name: 'createdAt', type: 'datetime', title: 'Created At', initialValue: () => new Date().toISOString() }
          ],
        },
      ],
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'comment',
      approved: 'approved',
    },
    prepare({ title, subtitle, approved }) {
      return {
        title: `${title} ${approved ? '(Approved)' : '(Pending)'}`,
        subtitle: subtitle,
      }
    },
  },
})
