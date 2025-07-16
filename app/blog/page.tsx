import { createClient } from "@/utils/supabase/server"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"
import { Calendar } from "lucide-react"
import type { Blog } from "@/lib/types"

export default async function BlogPage() {
  const supabase = await createClient()

  const { data: blogPosts } = (await supabase
    .from("blog")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false })) as { data: Blog[] | null }

  return (
    <div className="min-h-screen gradient-bg">
      <Navigation />

      <div className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Blog
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Thoughts, tutorials, and insights about web development, technology, and design.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts?.map((post) => (
              <Card
                key={post.id}
                className="bg-gray-800/50 border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 group"
              >
                <div className="relative overflow-hidden rounded-t-lg">
                  <Image
                    src={post.cover_image || "/placeholder.svg?height=250&width=400"}
                    alt={post.title}
                    width={400}
                    height={250}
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
                    {post.tags.map((tag) => (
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

          {!blogPosts?.length && (
            <div className="text-center py-16">
              <p className="text-gray-400 text-lg">No blog posts found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
