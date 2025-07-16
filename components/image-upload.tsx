"use client"

import type React from "react"

import { useState, useRef } from "react"
import { createClient } from "@/utils/supabase/client"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Upload, X, ImageIcon, Loader2, AlertCircle, CheckCircle } from "lucide-react"
import Image from "next/image"

interface ImageUploadProps {
  bucket: "portfolio" | "blog"
  onImagesChange: (urls: string[]) => void
  initialImages?: string[]
  maxImages?: number
  className?: string
}

export function ImageUpload({
  bucket,
  onImagesChange,
  initialImages = [],
  maxImages = 5,
  className,
}: ImageUploadProps) {
  const [images, setImages] = useState<string[]>(initialImages)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    })

    if (uploadError) {
      throw uploadError
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(filePath)

    return publicUrl
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    // Check if adding these files would exceed the limit
    if (images.length + files.length > maxImages) {
      setError(`Maximum ${maxImages} images allowed. You can upload ${maxImages - images.length} more.`)
      return
    }

    // Validate file types and sizes
    const validFiles = files.filter((file) => {
      if (!file.type.startsWith("image/")) {
        setError("Please select only image files")
        return false
      }
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        setError("Image size should be less than 5MB")
        return false
      }
      return true
    })

    if (validFiles.length === 0) return

    setUploading(true)
    setError("")
    setSuccess("")
    setUploadProgress(0)

    try {
      const uploadPromises = validFiles.map(async (file, index) => {
        const url = await uploadImage(file)
        setUploadProgress(((index + 1) / validFiles.length) * 100)
        return url
      })

      const uploadedUrls = await Promise.all(uploadPromises)
      const newImages = [...images, ...uploadedUrls]

      setImages(newImages)
      onImagesChange(newImages)
      setSuccess(`Successfully uploaded ${uploadedUrls.length} image(s)`)

      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (err: any) {
      console.error("Upload error:", err)
      setError(err.message || "Failed to upload images")
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const removeImage = async (urlToRemove: string, index: number) => {
    try {
      // Extract file path from URL for deletion
      const url = new URL(urlToRemove)
      const pathParts = url.pathname.split("/")
      const fileName = pathParts[pathParts.length - 1]

      // Delete from storage
      const { error } = await supabase.storage.from(bucket).remove([fileName])
      if (error) {
        console.error("Error deleting file:", error)
        // Continue anyway to remove from UI
      }

      const newImages = images.filter((_, i) => i !== index)
      setImages(newImages)
      onImagesChange(newImages)
      setSuccess("Image removed successfully")
    } catch (err) {
      console.error("Error removing image:", err)
      // Still remove from UI even if storage deletion fails
      const newImages = images.filter((_, i) => i !== index)
      setImages(newImages)
      onImagesChange(newImages)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      // Create a fake event to reuse the existing logic
      const fakeEvent = {
        target: { files },
      } as React.ChangeEvent<HTMLInputElement>
      handleFileSelect(fakeEvent)
    }
  }

  return (
    <div className={className}>
      <div className="space-y-4">
        {/* Upload Area */}
        <div
          className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-purple-500 transition-colors"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading || images.length >= maxImages}
          />

          {uploading ? (
            <div className="space-y-4">
              <Loader2 className="w-8 h-8 animate-spin text-purple-400 mx-auto" />
              <div className="space-y-2">
                <p className="text-gray-400">Uploading images...</p>
                <Progress value={uploadProgress} className="w-full" />
                <p className="text-sm text-gray-500">{Math.round(uploadProgress)}% complete</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <ImageIcon className="w-12 h-12 text-gray-500 mx-auto" />
              <div>
                <p className="text-gray-300 mb-2">
                  Drag and drop images here, or{" "}
                  <Button
                    type="button"
                    variant="link"
                    className="text-purple-400 hover:text-purple-300 p-0 h-auto"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={images.length >= maxImages}
                  >
                    browse files
                  </Button>
                </p>
                <p className="text-sm text-gray-500">
                  {images.length}/{maxImages} images • Max 5MB per image • JPG, PNG, GIF, WebP
                </p>
              </div>
              {images.length < maxImages && (
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-purple-600 hover:bg-purple-700"
                  disabled={images.length >= maxImages}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Images
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Messages */}
        {error && (
          <Alert className="border-red-500/50 bg-red-500/10">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-400">{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="border-green-500/50 bg-green-500/10">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <AlertDescription className="text-green-400">{success}</AlertDescription>
          </Alert>
        )}

        {/* Image Preview Grid */}
        {images.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-300">Uploaded Images</h4>
              <Badge variant="secondary" className="bg-purple-500/20 text-purple-300">
                {images.length} / {maxImages}
              </Badge>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((url, index) => (
                <div key={index} className="relative group">
                  <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-800">
                    <Image
                      src={url || "/placeholder.svg"}
                      alt={`Upload ${index + 1}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => removeImage(url, index)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  {index === 0 && (
                    <Badge className="absolute -top-2 -left-2 bg-purple-600 text-white text-xs">Featured</Badge>
                  )}
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500">
              The first image will be used as the featured/cover image. Drag to reorder (coming soon).
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
