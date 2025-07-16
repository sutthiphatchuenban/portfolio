export interface Portfolio {
  id: string
  title: string
  description: string | null
  content: string | null
  featured_image: string | null
  images: string[]
  technologies: string[]
  project_url: string | null
  github_url: string | null
  created_at: string
  updated_at: string
  is_featured: boolean
}

export interface Blog {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  cover_image: string | null
  images: string[]
  tags: string[]
  published: boolean
  created_at: string
  updated_at: string
  published_at: string | null
}

export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}
