import { createClient } from "@/utils/supabase/server"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import Image from "next/image"
import { Calendar, ExternalLink, Github, AlertCircle } from "lucide-react"
import type { Portfolio, Blog } from "@/lib/types"

// Mock data for fallback
const mockPortfolioItems = [
  {
    id: "1",
    title: "E-commerce Platform",
    description: "Modern e-commerce solution with React and Node.js",
    content: "Detailed content for E-commerce Platform.",
    featured_image: "/placeholder.svg?height=400&width=600",
    images: [],
    technologies: ["React", "Node.js", "PostgreSQL", "Stripe"],
    project_url: "https://example.com",
    github_url: "https://github.com/example",
    created_at: "2024-01-15",
    updated_at: "2024-01-15",
    is_featured: true,
  },
  {
    id: "2",
    title: "Task Management App",
    description: "Collaborative task management tool",
    content: "Detailed content for Task Management App.",
    featured_image: "/placeholder.svg?height=400&width=600",
    images: [],
    technologies: ["Vue.js", "Firebase", "Tailwind CSS"],
    project_url: "https://example.com",
    github_url: "https://github.com/example",
    created_at: "2024-01-10",
    updated_at: "2024-01-10",
    is_featured: true,
  },
  {
    id: "3",
    title: "Weather Dashboard",
    description: "Real-time weather monitoring dashboard",
    content: "Detailed content for Weather Dashboard.",
    featured_image: "/placeholder.svg?height=400&width=600",
    images: [],
    technologies: ["JavaScript", "Chart.js", "Weather API"],
    project_url: null,
    github_url: "https://github.com/example",
    created_at: "2024-01-05",
    updated_at: "2024-01-05",
    is_featured: true,
  },
]

const mockBlogPosts = [
  {
    id: "1",
    title: "Getting Started with React Hooks",
    slug: "getting-started-react-hooks",
    excerpt: "Learn the fundamentals of React Hooks and how they can simplify your components.",
    content: "Full content for Getting Started with React Hooks.",
    cover_image: "/placeholder.svg?height=300&width=500",
    images: [],
    tags: ["React", "JavaScript", "Frontend"],
    published: true,
    published_at: "2024-01-20",
    created_at: "2024-01-20",
    updated_at: "2024-01-20",
  },
  {
    id: "2",
    title: "Building Scalable APIs with Node.js",
    slug: "building-scalable-apis-nodejs",
    excerpt: "Best practices for creating robust and scalable REST APIs using Node.js and Express.",
    content: "Full content for Building Scalable APIs with Node.js.",
    cover_image: "/placeholder.svg?height=300&width=500",
    images: [],
    tags: ["Node.js", "API", "Backend"],
    published: true,
    published_at: "2024-01-18",
    created_at: "2024-01-18",
    updated_at: "2024-01-18",
  },
  {
    id: "3",
    title: "CSS Grid vs Flexbox: When to Use What",
    slug: "css-grid-vs-flexbox",
    excerpt: "A comprehensive comparison of CSS Grid and Flexbox layout systems.",
    content: "Full content for CSS Grid vs Flexbox: When to Use What.",
    cover_image: "/placeholder.svg?height=300&width=500",
    images: [],
    tags: ["CSS", "Frontend", "Layout"],
    published: true,
    published_at: "2024-01-15",
    created_at: "2024-01-15",
    updated_at: "2024-01-15",
  },
]

export default async function HomePage() {
  let portfolioItems: Portfolio[] = []
  let blogPosts: Blog[] = []
  let hasSupabaseConfig = false
  let supabaseError = ""

  try {
    const supabase = await createClient()
    hasSupabaseConfig = true

    // Fetch featured portfolio items
    const { data: portfolioData } = (await supabase
      .from("portfolio")
      .select("*")
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .limit(3)) as { data: Portfolio[] | null }

    // Fetch recent blog posts
    const { data: blogData } = (await supabase
      .from("blog")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .limit(3)) as { data: Blog[] | null }

    portfolioItems = portfolioData || []
    blogPosts = blogData || []
  } catch (error) {
    console.error("Supabase connection error:", error)
    supabaseError = error instanceof Error ? error.message : "Unknown error"
    // Use mock data as fallback
    portfolioItems = mockPortfolioItems as Portfolio[]
    blogPosts = mockBlogPosts as Blog[]
  }

  return (
    <div className="min-h-screen gradient-bg">
      <Navigation />

      {/* Environment Variables Warning */}
      {!hasSupabaseConfig && (
        <div className="px-4 pt-4">
          <div className="max-w-7xl mx-auto">
            <Alert className="border-yellow-500/50 bg-yellow-500/10 mb-8">
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              <AlertDescription className="text-yellow-200">
                <strong>Setup Required:</strong> Please configure your Supabase environment variables to enable full
                functionality.
                <br />
                <strong>Missing:</strong>{" "}
                <code className="bg-yellow-500/20 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code className="bg-yellow-500/20 px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>
                <br />
                <em>Currently showing demo data.</em>
              </AlertDescription>
            </Alert>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Hello, I'm Sutthiphat Chuenban
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
            I create beautiful and functional web applications using modern technologies. Welcome to my digital
            portfolio where creativity meets code.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700">
              <Link href="/portfolio">View My Work</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-purple-500 text-purple-400 hover:bg-purple-500/10 bg-transparent"
            >
              <Link href="/blog">Read My Blog</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Portfolio */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Featured Projects</h2>
            <p className="text-gray-400 text-lg">Some of my recent work {!hasSupabaseConfig && "(Demo Data)"}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {portfolioItems.map((item) => (
              <Card
                key={item.id}
                className="bg-gray-800/50 border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 group"
              >
                <div className="relative overflow-hidden rounded-t-lg">
                  <Image
                    src={item.featured_image || "/placeholder.svg?height=200&width=400"}
                    alt={item.title}
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardHeader>
                  <CardTitle className="text-white">{item.title}</CardTitle>
                  <CardDescription className="text-gray-400">{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {item.technologies.slice(0, 3).map((tech) => (
                      <Badge key={tech} variant="secondary" className="bg-purple-500/20 text-purple-300">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button asChild size="sm" variant="outline" className="border-purple-500/50 bg-transparent">
                      <Link href={`/portfolio/${item.id}`}>View Details</Link>
                    </Button>
                    {item.project_url && (
                      <Button asChild size="sm" variant="outline" className="border-purple-500/50 bg-transparent">
                        <Link href={item.project_url} target="_blank">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Live Demo
                        </Link>
                      </Button>
                    )}
                    {item.github_url && (
                      <Button asChild size="sm" variant="outline" className="border-purple-500/50 bg-transparent">
                        <Link href={item.github_url} target="_blank">
                          <Github className="w-4 h-4 mr-2" />
                          Code
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-purple-500 text-purple-400 hover:bg-purple-500/10 bg-transparent"
            >
              <Link href="/portfolio">View All Projects</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Recent Blog Posts */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Latest Articles</h2>
            <p className="text-gray-400 text-lg">
              Thoughts and insights on web development {!hasSupabaseConfig && "(Demo Data)"}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post) => (
              <Card
                key={post.id}
                className="bg-gray-800/50 border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 group"
              >
                <div className="relative overflow-hidden rounded-t-lg">
                  <Image
                    src={post.cover_image || "/placeholder.svg?height=200&width=400"}
                    alt={post.title}
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardHeader>
                  <CardTitle className="text-white line-clamp-2">{post.title}</CardTitle>
                  <CardDescription className="text-gray-400 line-clamp-3">{post.excerpt}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(post.published_at || post.created_at).toLocaleDateString()}
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {post.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="bg-purple-500/20 text-purple-300">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button asChild size="sm" variant="outline" className="border-purple-500/50 w-full bg-transparent">
                    <Link href={`/blog/${post.slug}`}>Read More</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-purple-500 text-purple-400 hover:bg-purple-500/10 bg-transparent"
            >
              <Link href="/blog">View All Articles</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
