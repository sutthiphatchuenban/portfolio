import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Circle, ExternalLink } from "lucide-react"

interface SetupStep {
  title: string
  description: string
  completed: boolean
  code?: string
}

export function SetupGuide() {
  const steps: SetupStep[] = [
    {
      title: "Create Supabase Project",
      description: "Sign up at supabase.com and create a new project",
      completed: false,
    },
    {
      title: "Get API Keys",
      description: "Copy your Project URL and anon key from Settings > API",
      completed: false,
    },
    {
      title: "Set Environment Variables",
      description: "Create .env.local file in your project root",
      completed: false,
      code: `NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key`,
    },
    {
      title: "Run Database Scripts",
      description: "Execute the SQL scripts to set up your database schema",
      completed: false,
    },
    {
      title: "Create Admin User",
      description: "Sign up through Supabase Auth to access admin panel",
      completed: false,
    },
  ]

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="bg-gray-800/50 border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <ExternalLink className="w-5 h-5 text-purple-400" />
            Setup Guide
          </CardTitle>
          <CardDescription className="text-gray-400">
            Follow these steps to configure your portfolio website with Supabase
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {steps.map((step, index) => (
            <div key={index} className="flex gap-4">
              <div className="flex-shrink-0 mt-1">
                {step.completed ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-500" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-medium text-white">{step.title}</h3>
                  <Badge variant="outline" className="text-xs">
                    Step {index + 1}
                  </Badge>
                </div>
                <p className="text-gray-400 text-sm mb-3">{step.description}</p>
                {step.code && (
                  <Alert className="bg-gray-900/50 border-gray-700">
                    <AlertDescription>
                      <pre className="text-xs text-gray-300 whitespace-pre-wrap">{step.code}</pre>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          ))}

          <Alert className="border-blue-500/50 bg-blue-500/10 mt-6">
            <AlertDescription className="text-blue-200">
              <strong>Need Help?</strong> Check the Supabase documentation at{" "}
              <a
                href="https://supabase.com/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:underline"
              >
                supabase.com/docs
              </a>{" "}
              for detailed setup instructions.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
