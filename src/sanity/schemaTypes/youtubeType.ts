import {defineType, defineField} from 'sanity'
import {DocumentVideoIcon} from '@sanity/icons/DocumentVideo'

export const youtubeType = defineType({
  name: 'youtube',
  type: 'object',
  title: 'YouTube Embed',
  icon: DocumentVideoIcon,
  fields: [
    defineField({
      name: 'url',
      type: 'url',
      title: 'YouTube video URL',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'url',
    },
    prepare({title}) {
      return {
        title: 'YouTube Embed',
        subtitle: title,
      }
    },
  },
})
