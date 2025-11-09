"use client"

import { Button } from "@/components/ui/button"
import { X, Star } from "lucide-react"
import { useState, useEffect, useMemo } from "react"
import type { Node, Edge } from "@xyflow/react"
import { findStartNode } from "@/lib/get-sequence"
import { FormRenderer } from "./form-renderer"
import type { NodeCondition, NodeData } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface PreviewModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  nodes: Node[]
  edges: Edge[]
  flowName?: string
}

export function PreviewModal({ open, onOpenChange, nodes, edges, flowName = "My Form1" }: PreviewModalProps) {
  const [nodeHistory, setNodeHistory] = useState<string[]>([])
  const [formValues, setFormValues] = useState<Record<string, Record<string, string | string[]>>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showConfetti, setShowConfetti] = useState(false)
  const { toast } = useToast()

  const startNodeId = useMemo(() => {
    return findStartNode(nodes)
  }, [nodes])

  useEffect(() => {
    if (open && startNodeId) {
      setNodeHistory([startNodeId])
      setFormValues({})
      setErrors({})
      setShowConfetti(false)
    }
  }, [open, startNodeId])

  const currentNodeId = nodeHistory[nodeHistory.length - 1]
  const currentNode = nodes.find((n) => n.id === currentNodeId)
  const nodeData = currentNode?.data as NodeData | undefined

  useEffect(() => {
    if (nodeData?.showConfetti) {
      setShowConfetti(true)
      const timer = setTimeout(() => setShowConfetti(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [currentNodeId, nodeData?.showConfetti])

  const validateCurrentStep = (): boolean => {
    if (!currentNode) return true

    const nodeData = currentNode.data as NodeData
    if (!nodeData.formFields || nodeData.formFields.length === 0) return true

    const newErrors: Record<string, string> = {}
    const currentValues = formValues[currentNode.id] || {}

    nodeData.formFields.forEach((field) => {
      if (field.required) {
        const value = currentValues[field.id]
        if (
          !value ||
          (Array.isArray(value) && value.length === 0) ||
          (typeof value === "string" && value.trim() === "")
        ) {
          newErrors[field.id] = "This field is required"
        }
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const findNextNodeId = (): string | null => {
    if (!currentNode) return null

    const nodeData = currentNode.data as NodeData
    const currentValues = formValues[currentNode.id] || {}

    const outgoingEdges = edges.filter((edge) => edge.source === currentNode.id)

    if (outgoingEdges.length === 0) {
      return null
    }

    if (nodeData.isConditional && nodeData.conditions && nodeData.conditions.length > 0) {
      for (const condition of nodeData.conditions) {
        const fieldValue = currentValues[condition.fieldId]

        if (evaluateCondition(condition, fieldValue)) {
          const targetEdge = outgoingEdges.find((edge) => edge.target === condition.targetNodeId)

          if (targetEdge) {
            return targetEdge.target
          }
        }
      }
    }

    const nextNode = outgoingEdges[0]?.target || null
    return nextNode
  }

  const evaluateCondition = (condition: NodeCondition, fieldValue: string | string[] | undefined): boolean => {
    if (!fieldValue) {
      return false
    }

    const value = Array.isArray(fieldValue) ? fieldValue.join(",") : String(fieldValue)
    const compareValue = condition.value

    let result = false
    switch (condition.operator) {
      case "equals":
        result = value === compareValue
        break
      case "not_equals":
        result = value !== compareValue
        break
      case "contains":
        result = value.toLowerCase().includes(compareValue.toLowerCase())
        break
      case "greater_than":
        result = Number(value) > Number(compareValue)
        break
      case "less_than":
        result = Number(value) < Number(compareValue)
        break
      default:
        return false
    }

    return result
  }

  const handleNext = () => {
    if (!validateCurrentStep()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const nextNodeId = findNextNodeId()
    if (nextNodeId) {
      setNodeHistory((prev) => [...prev, nextNodeId])
      setErrors({})
    } else {
      toast({
        title: "Flow Complete",
        description: "You've reached the end of the flow",
      })
    }
  }

  const handlePrevious = () => {
    if (nodeHistory.length > 1) {
      setNodeHistory((prev) => prev.slice(0, -1))
      setErrors({})
      setShowConfetti(false)
    }
  }

  const handleFormChange = (fieldId: string, value: string | string[]) => {
    if (!currentNode) return

    setFormValues((prev) => ({
      ...prev,
      [currentNode.id]: {
        ...(prev[currentNode.id] || {}),
        [fieldId]: value,
      },
    }))

    setErrors((prev) => {
      const newErrors = { ...prev }
      delete newErrors[fieldId]
      return newErrors
    })
  }

  const progressPercentage = nodes.length > 0 ? (nodeHistory.length / nodes.length) * 100 : 0
  const currentFormValues = currentNode ? formValues[currentNode.id] || {} : {}
  const totalSteps = nodes.filter((n) => n.type !== "input" && n.type !== "output").length
  const currentStep = nodeHistory.length

  const isAtEnd = !findNextNodeId()
  const customButtonLabel = nodeData?.buttonLabel
  const nextButtonLabel = customButtonLabel || (isAtEnd ? "Close" : "Next")
  const buttonTextColor = nodeData?.buttonTextColor || "#ffffff"
  const buttonBgColor = nodeData?.buttonBgColor || "#3b82f6"

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-gray-50">
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-[99999] overflow-hidden">
          {Array.from({ length: 150 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-20px`,
                width: `${Math.random() * 8 + 6}px`,
                height: `${Math.random() * 12 + 8}px`,
                backgroundColor: ["#3b82f6", "#8b5cf6", "#ef4444", "#22c55e", "#f59e0b", "#ec4899"][
                  Math.floor(Math.random() * 6)
                ],
                transform: `rotate(${Math.random() * 360}deg)`,
                animationDelay: `${Math.random() * 1}s`,
                animationDuration: `${Math.random() * 1 + 1.5}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="h-14 border-b bg-white flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <Star className="h-5 w-5 text-muted-foreground" />
          <h1 className="text-base font-medium">{flowName}</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 rounded-md border bg-muted/50">
            <span className="text-xs font-medium">Desktop</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md border">
            <span className="text-xs font-medium">Page {currentStep}</span>
          </div>
          <Button variant="default" size="sm" onClick={() => onOpenChange(false)} className="gap-2">
            <X className="h-4 w-4" />
            Exit preview
          </Button>
        </div>
      </div>

      <div className="h-2 bg-gray-200">
        <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${progressPercentage}%` }} />
      </div>

      <div className="flex-1 overflow-y-auto" style={{ height: "calc(100vh - 56px - 8px)" }}>
        <div className="flex items-start justify-center min-h-full py-12 px-6">
          <div className="w-full max-w-2xl bg-white rounded-lg shadow-sm border p-8">
            {currentNode ? (
              <div className="space-y-8">
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold">{nodeData?.label}</h2>
                  {nodeData?.description && <p className="text-base text-muted-foreground">{nodeData.description}</p>}
                </div>

                {nodeData?.formFields && nodeData.formFields.length > 0 ? (
                  <FormRenderer
                    fields={nodeData.formFields}
                    values={currentFormValues}
                    onChange={handleFormChange}
                    errors={errors}
                  />
                ) : (
                  <div className="text-center text-muted-foreground py-12">
                    {nodeData?.label || "Click Next to begin the form"}
                  </div>
                )}

                <div className="flex items-center justify-between pt-6 border-t">
                  <div className="text-sm text-muted-foreground">
                    Step {currentStep} of {totalSteps}
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={nodeHistory.length <= 1}
                      className="min-w-[100px] bg-transparent"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={isAtEnd ? () => onOpenChange(false) : handleNext}
                      className="min-w-[100px]"
                      style={{
                        backgroundColor: buttonBgColor,
                        color: buttonTextColor,
                      }}
                    >
                      {nextButtonLabel}
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-12">No nodes to display</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
