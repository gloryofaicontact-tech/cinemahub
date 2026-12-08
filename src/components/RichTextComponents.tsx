import { PortableTextComponents } from '@portabletext/react'
import Link from 'next/link'
import { urlFor } from '@/sanity/lib/image'

export const RichTextComponents: PortableTextComponents = {
  types: {
    image: ({ value }: any) => {
      if (!value?.asset?._ref) {
        return null
      }
      const alignment = value.alignment || 'center'
      const alignClass = alignment === 'left' ? 'mr-auto' : alignment === 'right' ? 'ml-auto' : 'mx-auto'
      
      return (
        <div className={`my-8 rounded-2xl overflow-hidden shadow-xl ring-1 ring-border/20 relative w-full md:w-3/4 lg:w-2/3 ${alignClass}`}>
          <img
            src={urlFor(value).url()}
            alt={value.alt || 'Blog Post Image'}
            className="w-full h-auto object-cover"
            loading="lazy"
          />
          {value.caption && (
            <div className="absolute bottom-0 inset-x-0 bg-background/80 backdrop-blur text-foreground text-sm p-3 text-center border-t border-border/50">
              {value.caption}
            </div>
          )}
        </div>
      )
    },
    youtube: ({ value }: any) => {
      const { url } = value
      if (!url) return null
      
      // Simple regex to extract youtube video id
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
      const match = url.match(regExp)
      const videoId = (match && match[2].length === 11) ? match[2] : null

      if (!videoId) return null

      return (
        <div className="my-8 aspect-video rounded-2xl overflow-hidden shadow-xl ring-1 ring-border/20">
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${videoId}`}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      )
    },
    button: ({ value }: any) => {
      if (!value?.url || !value?.text) return null
      
      const isPrimary = value.style !== 'secondary'
      
      return (
        <div className="my-6 flex justify-center">
          <Link 
            href={value.url}
            target={value.url.startsWith('http') ? '_blank' : undefined}
            rel={value.url.startsWith('http') ? 'noopener noreferrer' : undefined}
            className={`inline-flex items-center justify-center px-6 py-3 rounded-full font-bold transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg ${
              isPrimary 
                ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-primary/25' 
                : 'bg-transparent text-primary border-2 border-primary hover:bg-primary/10'
            }`}
          >
            {value.text}
          </Link>
        </div>
      )
    }
  },
  block: {
    normal: ({ children }: any) => <p className="text-lg md:text-xl font-light leading-relaxed mb-8 text-foreground/90">{children}</p>,
    h1: ({ children }: any) => <h1 className="text-4xl md:text-5xl font-extrabold mb-8 mt-14 text-foreground tracking-tight">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-3xl md:text-4xl font-bold mb-6 mt-12 text-foreground tracking-tight">{children}</h2>,
    h3: ({ children }: any) => <h3 className="text-2xl md:text-3xl font-semibold mb-5 mt-10 text-foreground">{children}</h3>,
    h4: ({ children }: any) => <h4 className="text-xl md:text-2xl font-medium mb-4 mt-8 text-foreground">{children}</h4>,
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-red-600 pl-6 py-2 my-10 text-2xl md:text-3xl font-light italic text-foreground/90 bg-red-600/5 rounded-r-lg">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: any) => <ul className="list-disc pl-6 mb-6 space-y-2 text-muted-foreground">{children}</ul>,
    number: ({ children }: any) => <ol className="list-decimal pl-6 mb-6 space-y-2 text-muted-foreground">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }: any) => <li className="pl-1">{children}</li>,
    number: ({ children }: any) => <li className="pl-1">{children}</li>,
  },
  marks: {
    link: ({ children, value }: any) => {
      const rel = !value?.href?.startsWith('/') ? 'noreferrer noopener' : undefined
      return (
        <Link href={value?.href || '#'} rel={rel} className="text-red-600 hover:text-red-700 underline decoration-red-600/30 underline-offset-4 transition-colors font-medium">
          {children}
        </Link>
      )
    },
    internalLink: ({ children }: any) => {
      return (
        <span className="text-red-600 hover:text-red-700 underline decoration-red-600/30 underline-offset-4 transition-colors font-medium cursor-pointer">
          {children}
        </span>
      )
    }
  },
}
