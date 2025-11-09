"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Plus, GitBranch } from "lucide-react"
import type { NodeCondition, FormField } from "@/lib/types"
import type { Node } from "@xyflow/react"

interface ConditionalBuilderProps {
  conditions: NodeCondition[]
  formFields: FormField[]
  allNodes: Node[]
  currentNodeId: string
  onChange: (conditions: NodeCondition[]) => void
}

export function ConditionalBuilder({
  conditions,
  formFields,
  allNodes,
  currentNodeId,
  onChange,
}: ConditionalBuilderProps) {
  const [expandedConditionId, setExpandedConditionId] = useState<string | null>(null)

  const addCondition = () => {
    const newCondition: NodeCondition = {
      id: `condition-${Date.now()}`,
      fieldId: formFields[0]?.id || "",
      operator: "equals",
      value: "",
    }
    onChange([...conditions, newCondition])
    setExpandedConditionId(newCondition.id)
  }

  const updateCondition = (id: string, updates: Partial<NodeCondition>) => {
    onChange(conditions.map((cond) => (cond.id === id ? { ...cond, ...updates } : cond)))
  }

  const deleteCondition = (id: string) => {
    onChange(conditions.filter((cond) => cond.id !== id))
  }

  // Filter out current node from available target nodes
  const availableNodes = allNodes.filter((node) => node.id !== currentNodeId)

  if (formFields.length === 0) {
    return (
      <div className="text-center py-4 text-sm text-muted-foreground">
        Add form fields first to create conditional branching
      </div>
    )
  }

  const getConditionSummary = (condition: NodeCondition) => {
    const field = formFields.find((f) => f.id === condition.fieldId)
    const targetNode = allNodes.find((n) => n.id === condition.targetNodeId)
    const fieldLabel = field?.label || "Unknown Field"
    const targetLabel = targetNode?.data?.label || "No Target"

    return `${fieldLabel} → ${targetLabel}`
  }

  return (
    <div className="space-y-3">
      {conditions.map((condition) => {
        const targetNode = allNodes.find((n) => n.id === condition.targetNodeId)
        const targetLabel = targetNode?.data?.label || "No Target"

        return (
          <Card key={condition.id} className="overflow-hidden">
            <CardHeader
              className="cursor-pointer p-3 hover:bg-muted/50"
              onClick={() => setExpandedConditionId(expandedConditionId === condition.id ? null : condition.id)}
            >
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-sm flex-1">{getConditionSummary(condition)}</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteCondition(condition.id)
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardHeader>

            {expandedConditionId === condition.id && (
              <CardContent className="p-3 pt-0 space-y-3 border-t">
                <div className="space-y-2">
                  <Label htmlFor={`field-${condition.id}`} className="text-xs">
                    When Field
                  </Label>
                  <Select
                    value={condition.fieldId}
                    onValueChange={(value) => updateCondition(condition.id, { fieldId: value })}
                  >
                    <SelectTrigger id={`field-${condition.id}`} className="h-8">
                      <SelectValue placeholder="Select field" />
                    </SelectTrigger>
                    <SelectContent>
                      {formFields.map((field) => (
                        <SelectItem key={field.id} value={field.id}>
                          {field.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`operator-${condition.id}`} className="text-xs">
                    Operator
                  </Label>
                  <Select
                    value={condition.operator}
                    onValueChange={(value: any) => updateCondition(condition.id, { operator: value })}
                  >
                    <SelectTrigger id={`operator-${condition.id}`} className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="equals">Equals</SelectItem>
                      <SelectItem value="not_equals">Not Equals</SelectItem>
                      <SelectItem value="contains">Contains</SelectItem>
                      <SelectItem value="greater_than">Greater Than</SelectItem>
                      <SelectItem value="less_than">Less Than</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`value-${condition.id}`} className="text-xs">
                    Value
                  </Label>
                  <Input
                    id={`value-${condition.id}`}
                    value={condition.value}
                    onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                    placeholder="Enter value"
                    className="h-8"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`target-${condition.id}`} className="text-xs">
                    Then Go To Node
                  </Label>
                  <Select
                    value={condition.targetNodeId || ""}
                    onValueChange={(value) => updateCondition(condition.id, { targetNodeId: value })}
                  >
                    <SelectTrigger id={`target-${condition.id}`} className="h-8">
                      <SelectValue placeholder="Select target node" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableNodes.map((node) => (
                        <SelectItem key={node.id} value={node.id}>
                          {node.data.label || node.id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            )}
          </Card>
        )
      })}

      <Button variant="outline" className="w-full bg-transparent" size="sm" onClick={addCondition}>
        <Plus className="h-4 w-4 mr-2" />
        Add Condition
      </Button>
    </div>
  )
}
