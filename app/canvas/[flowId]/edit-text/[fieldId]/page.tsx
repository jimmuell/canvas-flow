"use client"

import { useRouter, useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Save, Check } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { TiptapEditor } from "@/components/tiptap-editor"
import { getFlow, updateFlow } from "@/lib/auth"
import type { FormField } from "@/lib/types"

export default function EditTextPage() {
  const router = useRouter()
  const params = useParams()
  const flowId = params.flowId as string
  const fieldId = params.fieldId as string

  const [field, setField] = useState<FormField | null>(null)
  const [htmlContent, setHtmlContent] = useState("")
  const [canvasBackgroundColor, setCanvasBackgroundColor] = useState("#ffffff")
  const [loading, setLoading] = useState(true)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
  const [showSavedMessage, setShowSavedMessage] = useState(false)
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null)

  const [originalHtmlContent, setOriginalHtmlContent] = useState("")
  const [originalCanvasBackgroundColor, setOriginalCanvasBackgroundColor] = useState("#ffffff")

  useEffect(() => {
    const flow = getFlow(flowId)
    if (!flow) {
      router.push("/dashboard")
      return
    }

    // Find the field in the flow's nodes
    let foundField: FormField | null = null
    for (const node of flow.nodes) {
      if (node.data.formFields) {
        const f = node.data.formFields.find((field: FormField) => field.id === fieldId)
        if (f) {
          foundField = f
          break
        }
      }
    }

    if (!foundField) {
      router.push(`/canvas/${flowId}`)
      return
    }

    const initialHtmlContent = foundField.htmlContent || foundField.placeholder || ""
    const initialCanvasBackgroundColor = foundField.canvasBackgroundColor || "#ffffff"

    setField(foundField)
    setHtmlContent(initialHtmlContent)
    setCanvasBackgroundColor(initialCanvasBackgroundColor)
    setOriginalHtmlContent(initialHtmlContent)
    setOriginalCanvasBackgroundColor(initialCanvasBackgroundColor)
    setLoading(false)
  }, [flowId, fieldId, router])

  useEffect(() => {
    const hasChanges = htmlContent !== originalHtmlContent || canvasBackgroundColor !== originalCanvasBackgroundColor
    setHasUnsavedChanges(hasChanges)
  }, [htmlContent, canvasBackgroundColor, originalHtmlContent, originalCanvasBackgroundColor])

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = ""
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [hasUnsavedChanges])

  const handleNavigation = (path: string) => {
    if (hasUnsavedChanges) {
      setPendingNavigation(path)
      setShowUnsavedDialog(true)
    } else {
      router.push(path)
    }
  }

  const handleConfirmLeave = () => {
    setShowUnsavedDialog(false)
    if (pendingNavigation) {
      router.push(pendingNavigation)
    }
  }

  const handleSave = () => {
    if (!field) return

    const flow = getFlow(flowId)
    if (!flow) return

    // Update the field in the flow's nodes
    const updatedNodes = flow.nodes.map((node) => {
      if (node.data.formFields) {
        const updatedFields = node.data.formFields.map((f: FormField) => {
          if (f.id === fieldId) {
            return {
              ...f,
              htmlContent,
              canvasBackgroundColor,
            }
          }
          return f
        })
        return {
          ...node,
          data: {
            ...node.data,
            formFields: updatedFields,
          },
        }
      }
      return node
    })

    updateFlow(flowId, updatedNodes, flow.edges)

    setOriginalHtmlContent(htmlContent)
    setOriginalCanvasBackgroundColor(canvasBackgroundColor)
    setHasUnsavedChanges(false)
    setShowSavedMessage(true)

    // Hide the saved message after 3 seconds
    setTimeout(() => {
      setShowSavedMessage(false)
    }, 3000)
  }

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => handleNavigation(`/canvas/${flowId}`)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Canvas
            </Button>
            <div>
              <h1 className="text-xl font-semibold">Edit Text Display</h1>
              <p className="text-sm text-muted-foreground">{field?.label}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {showSavedMessage && (
              <div className="flex items-center gap-2 text-green-600 font-medium">
                <Check className="h-4 w-4" />
                Changes saved successfully
              </div>
            )}
            <Button onClick={handleSave} disabled={!hasUnsavedChanges}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Editor Panel */}
        <div className="flex-1 overflow-y-auto p-6 border-r">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="space-y-2 p-4 border rounded-lg bg-muted/20">
              <Label className="text-sm font-semibold">Canvas Background Color</Label>
              <p className="text-xs text-muted-foreground mb-2">
                Set the background color for the entire text display container
              </p>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={canvasBackgroundColor}
                  onChange={(e) => setCanvasBackgroundColor(e.target.value)}
                  className="w-16 h-10 p-1 cursor-pointer"
                />
                <Input
                  type="text"
                  value={canvasBackgroundColor}
                  onChange={(e) => setCanvasBackgroundColor(e.target.value)}
                  placeholder="#ffffff"
                  className="flex-1"
                />
                <Button variant="outline" size="sm" onClick={() => setCanvasBackgroundColor("#ffffff")}>
                  Reset
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold">Content Editor</Label>
              <p className="text-xs text-muted-foreground mb-2">
                Format your text using the toolbar below. Changes are shown in the preview panel.
              </p>
              <TiptapEditor content={htmlContent} onChange={setHtmlContent} />
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="w-1/2 overflow-y-auto p-6 bg-muted/30">
          <div className="max-w-2xl mx-auto">
            <h3 className="text-sm font-semibold mb-4">Live Preview</h3>
            <div className="bg-white rounded-lg p-8 shadow-sm border min-h-[400px]">
              <div
                className="rounded-lg p-6 border"
                style={{
                  backgroundColor: canvasBackgroundColor,
                }}
              >
                <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: htmlContent }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={showUnsavedDialog} onOpenChange={setShowUnsavedDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes that will be lost if you leave this page. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay on Page</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmLeave}>Leave Without Saving</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
