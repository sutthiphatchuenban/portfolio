import { createClient } from "@/utils/supabase/server"
import { Navigation } from "@/components/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"
import { Calendar, ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import type { Blog } from "@/lib/types"

interface BlogPostPageProps {
  params: Promise<{ slug: string }>
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)
  console.log("slug param:", slug, "decoded:", decodedSlug)
  const supabase = await createClient()

  const { data: post } = (await supabase
    .from("blog")
    .select("*")
    .ilike("slug", decodedSlug.trim())
    .eq("published", true)
    .single()) as { data: Blog | null }

  if (!post) {
    notFound()
  }

  return (
    <div className="min-h-screen gradient-bg">
      <Navigation />

      <article className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <Button asChild variant="ghost" className="mb-8 text-purple-400 hover:text-purple-300">
            <Link href="/blog">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Blog
            </Link>
          </Button>

          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">{post.title}</h1>

            <div className="flex items-center text-gray-400 mb-6">
              <Calendar className="w-4 h-4 mr-2" />
              {new Date(post.published_at || post.created_at).toLocaleDateString()}
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="bg-purple-500/20 text-purple-300">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {post.cover_image && (
            <div className="mb-8 rounded-lg overflow-hidden">
              <Image
                src={post.cover_image || "/placeholder.svg"}
                alt={post.title}
                width={800}
                height={400}
                className="w-full h-64 md:h-96 object-cover"
              />
            </div>
          )}

          <div className="prose prose-invert prose-purple max-w-none">
            <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">{post.content}</div>
          </div>

          {post.images && post.images.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4 text-white">Additional Images</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {post.images.map((image, index) => (
                  <div key={index} className="rounded-lg overflow-hidden">
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`${post.title} - Image ${index + 1}`}
                      width={400}
                      height={300}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  )
}
