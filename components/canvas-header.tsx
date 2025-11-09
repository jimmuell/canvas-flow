"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Check, Eye, Pencil } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useRef, useEffect } from "react"

interface CanvasHeaderProps {
  flowName?: string
  isSaving?: boolean
  onPreview?: () => void
  onRename?: (newName: string) => void
}

export function CanvasHeader({ flowName, isSaving = false, onPreview, onRename }: CanvasHeaderProps) {
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [editedName, setEditedName] = useState(flowName || "")
  const inputRef = useRef<HTMLInputElement>(null)

  // Update edited name when flowName prop changes
  useEffect(() => {
    setEditedName(flowName || "")
  }, [flowName])

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSaveName = () => {
    if (editedName.trim() && onRename) {
      onRename(editedName.trim())
    } else {
      setEditedName(flowName || "")
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveName()
    } else if (e.key === "Escape") {
      setEditedName(flowName || "")
      setIsEditing(false)
    }
  }

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <Input
              ref={inputRef}
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              onBlur={handleSaveName}
              onKeyDown={handleKeyDown}
              className="h-8 text-xl font-semibold"
            />
          ) : (
            <>
              <h1 className="text-xl font-semibold">{flowName || "CanvasFlow"}</h1>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsEditing(true)}>
                <Pencil className="h-3 w-3" />
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {isSaving ? (
            <span>Saving...</span>
          ) : (
            <>
              <Check className="h-4 w-4 text-green-600" />
              <span>All changes saved</span>
            </>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={onPreview}>
          <Eye className="mr-2 h-4 w-4" />
          Preview
        </Button>
      </div>
    </header>
  )
}
