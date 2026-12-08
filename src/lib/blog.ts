import { client } from "@/sanity/lib/client";

export interface BlogPostData {
  _id?: string;
  slug: string;
  title: string;
  publishedAt: string;
  readTime?: string;
  category: string;
  body: any[];
  imageUrl: string;
  relatedMovieIds?: number[];
  excerpt?: string;
  seoTitle?: string;
  seoDescription?: string;
  author?: { name: string };
}

export async function getPosts(): Promise<BlogPostData[]> {
  const query = `*[_type == "post"] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    "category": categories[0]->title,
    body,
    "imageUrl": mainImage.asset->url,
    relatedMovieIds,
    excerpt,
    seoTitle,
    seoDescription,
    "author": author->{name}
  }`;
  return client.fetch(query, {}, { next: { revalidate: 60 } });
}

export async function getPostBySlug(slug: string): Promise<BlogPostData | null> {
  const query = `*[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    "category": categories[0]->title,
    body,
    "imageUrl": mainImage.asset->url,
    relatedMovieIds,
    excerpt,
    seoTitle,
    seoDescription,
    "author": author->{name}
  }`;
  return client.fetch(query, { slug }, { next: { revalidate: 60 } });
}

export async function getPostComments(postId: string) {
  const query = `*[_type == "comment" && post._ref == $postId && approved == true] | order(_createdAt desc) {
    _id,
    name,
    comment,
    _createdAt,
    likes,
    dislikes,
    replies
  }`;
  return client.fetch(query, { postId }, { next: { revalidate: 60 } });
}

export async function getBlogPostsForMovie(movieId: number): Promise<BlogPostData[]> {
  const query = `*[_type == "post" && $movieId in relatedMovieIds] | order(publishedAt desc) {
    title,
    "slug": slug.current,
    publishedAt,
    "category": categories[0]->title,
    body,
    "imageUrl": mainImage.asset->url,
    relatedMovieIds,
    excerpt,
    seoTitle,
    seoDescription,
    "author": author->{name}
  }`;
  return client.fetch(query, { movieId }, { next: { revalidate: 60 } });
}
