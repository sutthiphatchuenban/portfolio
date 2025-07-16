import { createClient } from "@/utils/supabase/server"
import { Navigation } from "@/components/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"
import { Calendar, ExternalLink, Github, ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import type { Portfolio } from "@/lib/types"

interface PortfolioItemPageProps {
  params: { id: string }
}

export default async function PortfolioItemPage({ params }: PortfolioItemPageProps) {
  const { id } = params
  const supabase = await createClient()

  const { data: item } = (await supabase.from("portfolio").select("*").eq("id", id).single()) as {
    data: Portfolio | null
  }

  if (!item) {
    notFound()
  }

  return (
    <div className="min-h-screen gradient-bg">
      <Navigation />

      <article className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <Button asChild variant="ghost" className="mb-8 text-purple-400 hover:text-purple-300">
            <Link href="/portfolio">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Portfolio
            </Link>
          </Button>

          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">{item.title}</h1>

            {item.description && <p className="text-xl text-gray-400 mb-6">{item.description}</p>}

            <div className="flex items-center text-gray-400 mb-6">
              <Calendar className="w-4 h-4 mr-2" />
              {new Date(item.created_at).toLocaleDateString()}
            </div>

            {item.technologies && item.technologies.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {item.technologies.map((tech) => (
                  <Badge key={tech} variant="secondary" className="bg-purple-500/20 text-purple-300">
                    {tech}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {item.featured_image && (
            <div className="mb-8 rounded-lg overflow-hidden">
              <Image
                src={item.featured_image || "/placeholder.svg"}
                alt={item.title}
                width={800}
                height={400}
                className="w-full h-64 md:h-96 object-cover"
              />
            </div>
          )}

          <div className="prose prose-invert prose-purple max-w-none">
            {item.content && <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">{item.content}</div>}
          </div>

          {item.images && item.images.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4 text-white">Additional Images</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {item.images.map((image, index) => (
                  <div key={index} className="rounded-lg overflow-hidden">
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`${item.title} - Image ${index + 1}`}
                      width={400}
                      height={300}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4 mt-8 pt-8 border-t border-gray-700">
            {item.project_url && (
              <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700">
                <Link href={item.project_url} target="_blank">
                  <ExternalLink className="w-5 h-5 mr-2" />
                  Live Demo
                </Link>
              </Button>
            )}
            {item.github_url && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-purple-500 text-purple-400 hover:bg-purple-500/10 bg-transparent"
              >
                <Link href={item.github_url} target="_blank">
                  <Github className="w-5 h-5 mr-2" />
                  View Code
                </Link>
              </Button>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}
