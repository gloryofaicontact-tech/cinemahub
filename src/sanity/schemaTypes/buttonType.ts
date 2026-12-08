import {defineType, defineField} from 'sanity'
import {LinkIcon} from '@sanity/icons/Link'

export const buttonType = defineType({
  name: 'button',
  type: 'object',
  title: 'Custom Button',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'text',
      type: 'string',
      title: 'Button Text',
      description: 'e.g., "Download Subtitles Here"',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'url',
      type: 'url',
      title: 'Button URL',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'style',
      type: 'string',
      title: 'Button Style',
      options: {
        list: [
          { title: 'Primary (Solid)', value: 'primary' },
          { title: 'Secondary (Outline)', value: 'secondary' },
        ],
        layout: 'radio',
      },
      initialValue: 'primary',
    }),
    defineField({
      name: 'alignment',
      type: 'string',
      title: 'Button Alignment',
      options: {
        list: [
          { title: 'Left', value: 'left' },
          { title: 'Center', value: 'center' },
          { title: 'Right', value: 'right' },
        ],
        layout: 'radio',
      },
      initialValue: 'left',
    }),
  ],
  preview: {
    select: {
      title: 'text',
      subtitle: 'url',
    },
    prepare({title, subtitle}) {
      return {
        title: `🔘 ${title}`,
        subtitle,
      }
    },
  },
})
