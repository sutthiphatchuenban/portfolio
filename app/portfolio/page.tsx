import { createClient } from "@/utils/supabase/server"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"
import { Calendar, ExternalLink, Github } from "lucide-react"
import type { Portfolio } from "@/lib/types"

export default async function PortfolioPage() {
  const supabase = await createClient()

  const { data: portfolioItems } = (await supabase
    .from("portfolio")
    .select("*")
    .order("created_at", { ascending: false })) as { data: Portfolio[] | null }

  return (
    <div className="min-h-screen gradient-bg">
      <Navigation />

      <div className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              My Portfolio
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              A collection of projects I've worked on, showcasing my skills in web development and design.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {portfolioItems?.map((item) => (
              <Card
                key={item.id}
                className="bg-gray-800/50 border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 group"
              >
                <div className="relative overflow-hidden rounded-t-lg">
                  <Image
                    src={item.featured_image || "/placeholder.svg?height=250&width=400"}
                    alt={item.title}
                    width={400}
                    height={250}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {item.is_featured && (
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-purple-600 text-white">Featured</Badge>
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="text-white">{item.title}</CardTitle>
                  <CardDescription className="text-gray-400">{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(item.created_at).toLocaleDateString()}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {item.technologies.map((tech) => (
                      <Badge key={tech} variant="secondary" className="bg-purple-500/20 text-purple-300">
                        {tech}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <Button asChild size="sm" variant="outline" className="border-purple-500/50 flex-1 bg-transparent">
                      <Link href={`/portfolio/${item.id}`}>View Details</Link>
                    </Button>
                    {item.project_url && (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="border-purple-500/50 flex-1 bg-transparent"
                      >
                        <Link href={item.project_url} target="_blank">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Live Demo
                        </Link>
                      </Button>
                    )}
                    {item.github_url && (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="border-purple-500/50 flex-1 bg-transparent"
                      >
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

          {!portfolioItems?.length && (
            <div className="text-center py-16">
              <p className="text-gray-400 text-lg">No portfolio items found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
