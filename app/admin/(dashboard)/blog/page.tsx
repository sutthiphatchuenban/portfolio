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
  Calendar,
  ImageIcon,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import type { Blog } from "@/lib/types"
import { ImageUpload } from "@/components/image-upload"

export default function BlogManagementPage() {
  const [blogPosts, setBlogPosts] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPost, setEditingPost] = useState<Blog | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image: "",
    images: [] as string[],
    tags: "",
    published: false,
  })

  const supabase = createClient()

  useEffect(() => {
    loadBlogPosts()
  }, [])

  const loadBlogPosts = async () => {
    try {
      const { data, error } = await supabase.from("blog").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setBlogPosts(data || [])
    } catch (err) {
      console.error("Error loading blog posts:", err)
      setError("Failed to load blog posts")
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      cover_image: "",
      images: [],
      tags: "",
      published: false,
    })
    setEditingPost(null)
  }

  const handleEdit = (post: Blog) => {
    setEditingPost(post)
    setFormData({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || "",
      content: post.content || "",
      cover_image: post.cover_image || "",
      images: post.images || [],
      tags: post.tags.join(", "),
      published: post.published,
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage("")
    setError("")

    try {
      const postData = {
        title: formData.title,
        slug: formData.slug,
        excerpt: formData.excerpt,
        content: formData.content,
        cover_image: formData.images.length > 0 ? formData.images[0] : formData.cover_image,
        images: formData.images,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        published: formData.published,
        updated_at: new Date().toISOString(),
      }

      if (editingPost) {
        // Update existing post
        const { error } = await supabase.from("blog").update(postData).eq("id", editingPost.id)
        if (error) throw error
        setMessage("Blog post updated successfully!")
      } else {
        // Create new post
        const { error } = await supabase.from("blog").insert([postData])
        if (error) throw error
        setMessage("Blog post created successfully!")
      }

      setIsDialogOpen(false)
      resetForm()
      loadBlogPosts()
    } catch (err) {
      console.error("Error saving blog post:", err)
      setError("Failed to save blog post")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog post?")) return

    try {
      const { error } = await supabase.from("blog").delete().eq("id", id)
      if (error) throw error

      setMessage("Blog post deleted successfully!")
      loadBlogPosts()
    } catch (err) {
      console.error("Error deleting blog post:", err)
      setError("Failed to delete blog post")
    }
  }

  const handleTogglePublish = async (post: Blog) => {
    try {
      const { error } = await supabase
        .from("blog")
        .update({ published: !post.published, updated_at: new Date().toISOString() })
        .eq("id", post.id)

      if (error) throw error
      loadBlogPosts()
    } catch (err) {
      console.error("Error updating publish status:", err)
      setError("Failed to update publish status")
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-4 mb-8">
          <SidebarTrigger className="text-purple-400 hover:text-purple-300" />
          <div>
            <h1 className="text-3xl font-bold text-white">Blog Management</h1>
            <p className="text-gray-400">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="">
      {" "}
      {/* Removed p-6 here */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="text-purple-400 hover:text-purple-300" />
          <div>
            <h1 className="text-3xl font-bold text-white">Blog Management</h1>
            <p className="text-gray-400">Manage your blog posts</p>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Blog Post
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-800 border-purple-500/20 max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white">{editingPost ? "Edit Blog Post" : "Add New Blog Post"}</DialogTitle>
              <DialogDescription className="text-gray-400">
                {editingPost ? "Update the blog post details" : "Create a new blog post"}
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
                  placeholder="Blog post title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug" className="text-gray-300">
                  Slug *
                </Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="unique-slug-for-post"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt" className="text-gray-300">
                  Excerpt
                </Label>
                <Textarea
                  id="excerpt"
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Brief summary of the blog post"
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
                  placeholder="Full blog post content (supports Markdown)"
                  rows={6}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300">Images</Label>
                <ImageUpload
                  bucket="blog"
                  onImagesChange={(urls) => setFormData({ ...formData, images: urls })}
                  initialImages={formData.images}
                  maxImages={3}
                />
                <p className="text-xs text-gray-500">
                  Upload up to 3 images. The first image will be used as the featured image.
                </p>
              </div>

              {/* Fallback URL input for manual entry */}
              <div className="space-y-2">
                <Label htmlFor="cover_image" className="text-gray-300">
                  Or enter image URL manually
                </Label>
                <Input
                  id="cover_image"
                  type="url"
                  value={formData.cover_image}
                  onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags" className="text-gray-300">
                  Tags
                </Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Web Development, AI, Tutorial (comma separated)"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="published"
                  checked={formData.published}
                  onCheckedChange={(checked) => setFormData({ ...formData, published: checked })}
                />
                <Label htmlFor="published" className="text-gray-300">
                  Publish Post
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
                      {editingPost ? "Update" : "Create"}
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogPosts.map((post) => (
          <Card key={post.id} className="bg-gray-800/50 border-purple-500/20 group">
            <div className="relative">
              {post.cover_image && (
                <div className="relative h-48 overflow-hidden rounded-t-lg">
                  <Image
                    src={post.cover_image || "/placeholder.svg"}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <div className="absolute top-2 left-2">
                <Badge className={post.published ? "bg-green-600 text-white" : "bg-yellow-600 text-white"}>
                  {post.published ? (
                    <>
                      <Eye className="w-3 h-3 mr-1" /> Published
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3 h-3 mr-1" /> Draft
                    </>
                  )}
                </Badge>
              </div>
            </div>

            <CardHeader>
              <CardTitle className="text-white text-lg">{post.title}</CardTitle>
              {post.excerpt && <CardDescription className="text-gray-400">{post.excerpt}</CardDescription>}
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {post.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="bg-purple-500/20 text-purple-300 text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {post.tags.length > 3 && (
                      <Badge variant="secondary" className="bg-gray-500/20 text-gray-400 text-xs">
                        +{post.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(post.created_at).toLocaleDateString()}
                </div>

                <div className="flex gap-2 pt-2 border-t border-gray-700">
                  <Button asChild size="sm" variant="outline" className="border-purple-500/50 bg-transparent">
                    <Link href={`/blog/${post.slug}`} target="_blank">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View
                    </Link>
                  </Button>
                  <Button
                    onClick={() => handleTogglePublish(post)}
                    size="sm"
                    variant="outline"
                    className={
                      post.published
                        ? "border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10 bg-transparent"
                        : "border-green-500/50 text-green-400 hover:bg-green-500/10 bg-transparent"
                    }
                  >
                    {post.published ? (
                      <>
                        <EyeOff className="w-3 h-3 mr-1" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3 mr-1" />
                        Publish
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => handleEdit(post)}
                    size="sm"
                    variant="outline"
                    className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10 bg-transparent"
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    onClick={() => handleDelete(post.id)}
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
      {blogPosts.length === 0 && (
        <div className="text-center py-16">
          <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Blog Posts</h3>
          <p className="text-gray-500 mb-4">Create your first blog post to get started</p>
          <Button onClick={() => setIsDialogOpen(true)} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Blog Post
          </Button>
        </div>
      )}
    </div>
  )
}
