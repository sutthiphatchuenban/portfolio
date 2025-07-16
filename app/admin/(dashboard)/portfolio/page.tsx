"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Github,
  Calendar,
  Star,
  ImageIcon,
  Save,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link" // Import Link
import type { Portfolio } from "@/lib/types"
import { ImageUpload } from "@/components/image-upload"

export default function PortfolioPage() {
  const [portfolioItems, setPortfolioItems] = useState<Portfolio[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Portfolio | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content: "",
    featured_image: "",
    images: [] as string[],
    technologies: "",
    project_url: "",
    github_url: "",
    is_featured: false,
  })

  const supabase = createClient()

  useEffect(() => {
    loadPortfolioItems()
  }, [])

  const loadPortfolioItems = async () => {
    try {
      const { data, error } = await supabase.from("portfolio").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setPortfolioItems(data || [])
    } catch (err) {
      console.error("Error loading portfolio:", err)
      setError("Failed to load portfolio items")
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      content: "",
      featured_image: "",
      images: [],
      technologies: "",
      project_url: "",
      github_url: "",
      is_featured: false,
    })
    setEditingItem(null)
  }

  const handleEdit = (item: Portfolio) => {
    setEditingItem(item)
    setFormData({
      title: item.title,
      description: item.description || "",
      content: item.content || "",
      featured_image: item.featured_image || "",
      images: item.images || [],
      technologies: item.technologies.join(", "),
      project_url: item.project_url || "",
      github_url: item.github_url || "",
      is_featured: item.is_featured,
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage("")
    setError("")

    try {
      const portfolioData = {
        title: formData.title,
        description: formData.description,
        content: formData.content,
        featured_image: formData.images.length > 0 ? formData.images[0] : formData.featured_image,
        images: formData.images,
        technologies: formData.technologies
          .split(",")
          .map((tech) => tech.trim())
          .filter(Boolean),
        project_url: formData.project_url || null,
        github_url: formData.github_url || null,
        is_featured: formData.is_featured,
        updated_at: new Date().toISOString(),
      }

      if (editingItem) {
        // Update existing item
        const { error } = await supabase.from("portfolio").update(portfolioData).eq("id", editingItem.id)
        if (error) throw error
        setMessage("Portfolio item updated successfully!")
      } else {
        // Create new item
        const { error } = await supabase.from("portfolio").insert([portfolioData])
        if (error) throw error
        setMessage("Portfolio item created successfully!")
      }

      setIsDialogOpen(false)
      resetForm()
      loadPortfolioItems()
    } catch (err) {
      console.error("Error saving portfolio item:", err)
      setError("Failed to save portfolio item")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this portfolio item?")) return

    try {
      const { error } = await supabase.from("portfolio").delete().eq("id", id)
      if (error) throw error

      setMessage("Portfolio item deleted successfully!")
      loadPortfolioItems()
    } catch (err) {
      console.error("Error deleting portfolio item:", err)
      setError("Failed to delete portfolio item")
    }
  }

  const handleToggleFeatured = async (item: Portfolio) => {
    try {
      const { error } = await supabase
        .from("portfolio")
        .update({ is_featured: !item.is_featured, updated_at: new Date().toISOString() })
        .eq("id", item.id)

      if (error) throw error
      loadPortfolioItems()
    } catch (err) {
      console.error("Error updating featured status:", err)
      setError("Failed to update featured status")
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-4 mb-8">
          <SidebarTrigger className="text-purple-400 hover:text-purple-300" />
          <div>
            <h1 className="text-3xl font-bold text-white">Portfolio Management</h1>
            <p className="text-gray-400">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-2 sm:px-4 md:px-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="text-purple-400 hover:text-purple-300" />
          <div>
            <h1 className="text-3xl font-bold text-white">Portfolio Management</h1>
            <p className="text-gray-400">Manage your portfolio items</p>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Portfolio Item
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-800 border-purple-500/20 w-full max-w-lg sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white">
                {editingItem ? "Edit Portfolio Item" : "Add New Portfolio Item"}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                {editingItem ? "Update the portfolio item details" : "Create a new portfolio item"}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-gray-300">
                  Title *
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Project title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-300">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Brief description of the project"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content" className="text-gray-300">
                  Content
                </Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Detailed project description"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300">Images</Label>
                <ImageUpload
                  bucket="portfolio"
                  onImagesChange={(urls) => setFormData({ ...formData, images: urls })}
                  initialImages={formData.images}
                  maxImages={5}
                />
                <p className="text-xs text-gray-500">
                  Upload up to 5 images. The first image will be used as the featured image.
                </p>
              </div>

              {/* Fallback URL input for manual entry */}
              <div className="space-y-2">
                <Label htmlFor="featured_image" className="text-gray-300">
                  Or enter image URL manually
                </Label>
                <Input
                  id="featured_image"
                  type="url"
                  value={formData.featured_image}
                  onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="technologies" className="text-gray-300">
                  Technologies
                </Label>
                <Input
                  id="technologies"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="React, Node.js, PostgreSQL (comma separated)"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="project_url" className="text-gray-300">
                    Project URL
                  </Label>
                  <Input
                    id="project_url"
                    type="url"
                    value={formData.project_url}
                    onChange={(e) => setFormData({ ...formData, project_url: e.target.value })}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="https://project-demo.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="github_url" className="text-gray-300">
                    GitHub URL
                  </Label>
                  <Input
                    id="github_url"
                    type="url"
                    value={formData.github_url}
                    onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="https://github.com/username/repo"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                />
                <Label htmlFor="is_featured" className="text-gray-300">
                  Featured Project
                </Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                  {saving ? (
                    <>
                      <Save className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {editingItem ? "Update" : "Create"}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="border-gray-600 bg-transparent"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      {message && (
        <Alert className="border-green-500/50 bg-green-500/10 mb-6">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <AlertDescription className="text-green-400">{message}</AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert className="border-red-500/50 bg-red-500/10 mb-6">
          <AlertCircle className="h-4 w-4 text-red-500" />
          <AlertDescription className="text-red-400">{error}</AlertDescription>
        </Alert>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-x-auto md:overflow-x-visible">
        {portfolioItems.map((item) => (
          <Card key={item.id} className="bg-gray-800/50 border-purple-500/20 group w-full flex flex-col h-full">
            <div className="relative">
              {item.featured_image && (
                <div className="relative h-48 overflow-hidden rounded-t-lg">
                  <Image
                    src={item.featured_image || "/placeholder.svg"}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              {item.is_featured && (
                <div className="absolute top-2 left-2">
                  <Badge className="bg-purple-600 text-white">
                    <Star className="w-3 h-3 mr-1" />
                    Featured
                  </Badge>
                </div>
              )}
            </div>

            <CardHeader>
              <CardTitle className="text-white text-lg">{item.title}</CardTitle>
              {item.description && <CardDescription className="text-gray-400">{item.description}</CardDescription>}
            </CardHeader>

            <CardContent className="flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                {item.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.technologies.slice(0, 3).map((tech) => (
                      <Badge key={tech} variant="secondary" className="bg-purple-500/20 text-purple-300 text-xs">
                        {tech}
                      </Badge>
                    ))}
                    {item.technologies.length > 3 && (
                      <Badge variant="secondary" className="bg-gray-500/20 text-gray-400 text-xs">
                        +{item.technologies.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(item.created_at).toLocaleDateString()}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button asChild size="sm" variant="outline" className="border-purple-500/50 bg-transparent">
                    <Link href={`/portfolio/${item.id}`} target="_blank">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View
                    </Link>
                  </Button>
                  {item.project_url && (
                    <Button asChild size="sm" variant="outline" className="border-purple-500/50 bg-transparent">
                      <a href={item.project_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-3 h-3 mr-1" />
                        Demo
                      </a>
                    </Button>
                  )}
                  {item.github_url && (
                    <Button asChild size="sm" variant="outline" className="border-purple-500/50 bg-transparent">
                      <a href={item.github_url} target="_blank" rel="noopener noreferrer">
                        <Github className="w-3 h-3 mr-1" />
                        Code
                      </a>
                    </Button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-700 mt-auto">
                  <Button
                    onClick={() => handleToggleFeatured(item)}
                    size="sm"
                    variant="outline"
                    className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10 bg-transparent"
                  >
                    <Star className="w-3 h-3 mr-1" />
                    {item.is_featured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    onClick={() => handleEdit(item)}
                    size="sm"
                    variant="outline"
                    className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10 bg-transparent"
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    onClick={() => handleDelete(item.id)}
                    size="sm"
                    variant="outline"
                    className="border-red-500/50 text-red-400 hover:bg-red-500/10 bg-transparent"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {portfolioItems.length === 0 && (
        <div className="text-center py-16">
          <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Portfolio Items</h3>
          <p className="text-gray-500 mb-4">Create your first portfolio item to get started</p>
          <Button onClick={() => setIsDialogOpen(true)} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Portfolio Item
          </Button>
        </div>
      )}
    </div>
  )
}
