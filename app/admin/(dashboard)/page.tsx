import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Book, Eye, Folder, Star, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function Dashboard() {
  return (
    <div className="p-6 flex-1">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-400">Welcome to your admin panel</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gray-800 text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Portfolio Items</CardTitle>
            <Folder className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-gray-400">2 featured</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Blog Posts</CardTitle>
            <Book className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-gray-400">2 published</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Published Posts</CardTitle>
            <Eye className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-gray-400">1 drafts</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Featured Projects</CardTitle>
            <Star className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-gray-400">1 regular</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gray-800 text-white">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <p className="text-sm text-gray-400">Common tasks you might want to perform</p>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/admin/portfolio" className="flex items-center text-purple-400 hover:underline">
              <ArrowRight className="h-4 w-4 mr-2" /> Manage Portfolio Items
            </Link>
            <Link href="/admin/blog" className="flex items-center text-purple-400 hover:underline">
              <ArrowRight className="h-4 w-4 mr-2" /> Manage Blog Posts
            </Link>
            <Link href="/" className="flex items-center text-purple-400 hover:underline">
              <ArrowRight className="h-4 w-4 mr-2" /> View Public Site
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 text-white">
          <CardHeader>
            <CardTitle className="text-lg">System Status</CardTitle>
            <p className="text-sm text-gray-400">Current system information</p>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span>Database</span>
              <span className="text-green-500">Connected</span>
            </div>
            <div className="flex justify-between">
              <span>Storage</span>
              <span className="text-green-500">Available</span>
            </div>
            <div className="flex justify-between">
              <span>Authentication</span>
              <span className="text-green-500">Active</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
