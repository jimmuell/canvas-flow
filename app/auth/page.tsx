"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { SignInForm } from "@/components/auth/sign-in-form"
import { SignUpForm } from "@/components/auth/sign-up-form"

export default function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const router = useRouter()

  const handleSuccess = () => {
    router.push("/dashboard")
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">CanvasFlow</h1>
          <p className="mt-2 text-muted-foreground">Visual flow editor for your ideas</p>
        </div>

        {mode === "signin" ? (
          <SignInForm onSuccess={handleSuccess} onToggleMode={() => setMode("signup")} />
        ) : (
          <SignUpForm onSuccess={handleSuccess} onToggleMode={() => setMode("signin")} />
        )}
      </div>
    </div>
  )
}
