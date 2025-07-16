"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [supabaseConfigured, setSupabaseConfigured] = useState(false)
  const [isInitializing, setIsInitializing] = useState(true)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const initializePage = async () => {
      try {
        // Check if Supabase is configured
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        if (!supabaseUrl || !supabaseAnonKey) {
          setSupabaseConfigured(false)
          setError("Supabase is not configured. Please set up your environment variables.")
          setIsInitializing(false)
          return
        }

        setSupabaseConfigured(true)

        // Check URL params for errors
        const urlError = searchParams.get("error")
        if (urlError === "supabase_not_configured") {
          setError("Supabase configuration error. Please check your environment variables.")
        }

        // Only check user if Supabase is configured
        const { createClient } = await import("@/utils/supabase/client")
        const supabase = createClient()

        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user) {
          router.replace("/admin")
          return
        }
      } catch (err) {
        console.error("Initialization error:", err)
        setSupabaseConfigured(false)
        setError("Failed to initialize authentication. Please check your Supabase configuration.")
      } finally {
        setIsInitializing(false)
      }
    }

    initializePage()
  }, [router, searchParams])

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!supabaseConfigured) {
      setError("Please configure Supabase first")
      setLoading(false)
      return
    }

    try {
      const { createClient } = await import("@/utils/supabase/client")
      const supabase = createClient()

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
      } else {
        router.replace("/admin")
      }
    } catch (err) {
      setError("Failed to connect to authentication service")
    }

    setLoading(false)
  }

  const handleSignUp = async () => {
    if (!supabaseConfigured) {
      setError("Please configure Supabase first")
      return
    }

    setLoading(true)
    setError("")

    try {
      const { createClient } = await import("@/utils/supabase/client")
      const supabase = createClient()

      const { error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) {
        setError(error.message)
      } else {
        setError("Success! Check your email for the confirmation link.")
      }
    } catch (err) {
      setError("Failed to connect to authentication service")
    }

    setLoading(false)
  }

  // Show loading state while initializing
  if (isInitializing) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-gray-800/50 border-purple-500/20">
          <CardContent className="flex items-center justify-center py-8">
            <div className="flex items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
              <span className="text-gray-300">Loading...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gray-800/50 border-purple-500/20">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-white">Admin Login</CardTitle>
          <CardDescription className="text-gray-400">
            {supabaseConfigured ? "Sign in to access the admin dashboard" : "Setup required"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!supabaseConfigured && (
            <Alert className="border-yellow-500/50 bg-yellow-500/10 mb-6">
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              <AlertDescription className="text-yellow-200">
                <strong>Supabase Setup Required:</strong>
                <br />
                Please add these environment variables to your{" "}
                <code className="bg-yellow-500/20 px-1 rounded">.env.local</code> file:
                <br />
                <br />
                <code className="bg-yellow-500/20 px-2 py-1 rounded text-xs block mb-1">
                  NEXT_PUBLIC_SUPABASE_URL=your_project_url
                </code>
                <code className="bg-yellow-500/20 px-2 py-1 rounded text-xs block">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
                </code>
                <br />
                <small>Then restart your development server.</small>
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={!supabaseConfigured || loading}
                className="bg-gray-700 border-gray-600 text-white disabled:opacity-50"
                placeholder="admin@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={!supabaseConfigured || loading}
                className="bg-gray-700 border-gray-600 text-white disabled:opacity-50"
                placeholder="••••••••"
                minLength={6}
              />
            </div>

            {error && (
              <Alert
                className={`${
                  error.includes("Success") || error.includes("email")
                    ? "border-green-500/50 bg-green-500/10"
                    : "border-red-500/50 bg-red-500/10"
                }`}
              >
                <AlertDescription
                  className={error.includes("Success") || error.includes("email") ? "text-green-400" : "text-red-400"}
                >
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
                disabled={loading || !supabaseConfigured}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full border-purple-500/50 text-purple-400 hover:bg-purple-500/10 bg-transparent disabled:opacity-50"
                onClick={handleSignUp}
                disabled={loading || !supabaseConfigured}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Admin Account"
                )}
              </Button>
            </div>
          </form>

          {supabaseConfigured && (
            <div className="mt-6 p-3 bg-gray-700/30 rounded-lg">
              <p className="text-sm text-gray-400 text-center">
                <strong>First time setup:</strong>
                <br />
                1. Click "Create Admin Account"
                <br />
                2. Check your email for confirmation
                <br />
                3. Return here to sign in
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Button asChild variant="ghost" className="text-purple-400 hover:text-purple-300">
              <a href="/">← Back to Website</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
