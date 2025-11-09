"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Workflow, ChevronDown, AlertCircle, AlertTriangle } from "lucide-react"
import { FormFieldBuilder } from "@/components/form-field-builder"
import { ConditionalBuilder } from "@/components/conditional-builder"
import type { FormField, NodeCondition } from "@/lib/types"
import type { Node, Edge } from "@xyflow/react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { useState, useMemo } from "react"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { validateNode, validateConditions } from "@/lib/validation"

interface InspectorPanelProps {
  selectedType: "canvas" | "node" | null
  selectedNode: string | null
  tempLabel: string
  tempBgColor: string
  nodePosition: { x: number; y: number } | null
  nodeWidth: number | null
  nodeHeight: number | null
  nodeType: string | null
  formFields: FormField[]
  conditions: NodeCondition[]
  allNodes: Node[]
  allEdges: Edge[]
  onFormFieldsChange: (fields: FormField[]) => void
  onConditionsChange: (conditions: NodeCondition[]) => void
  layoutDirection: "TB" | "LR"
  onLayoutDirectionChange: (value: "TB" | "LR") => void
  onLabelChange: (value: string) => void
  onBgColorChange: (value: string) => void
  onSave: () => void
  onDiscard: () => void
  onAddNode: () => void
  onAutoLayout: () => void
  onConfettiChange: (checked: boolean) => void
  onButtonLabelChange: (value: string) => void
  onButtonTextColorChange: (value: string) => void
  onButtonBgColorChange: (value: string) => void
}

export function InspectorPanel({
  selectedType,
  selectedNode,
  tempLabel,
  tempBgColor,
  nodePosition,
  nodeWidth,
  nodeHeight,
  nodeType,
  formFields,
  conditions,
  allNodes,
  allEdges,
  onFormFieldsChange,
  onConditionsChange,
  layoutDirection,
  onLayoutDirectionChange,
  onLabelChange,
  onBgColorChange,
  onSave,
  onDiscard,
  onAddNode,
  onAutoLayout,
  onConfettiChange,
  onButtonLabelChange,
  onButtonTextColorChange,
  onButtonBgColorChange,
}: InspectorPanelProps) {
  const [isBasicOpen, setIsBasicOpen] = useState(false)
  const [isFormFieldsOpen, setIsFormFieldsOpen] = useState(false)
  const [isConditionalOpen, setIsConditionalOpen] = useState(false)
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)

  const isStartOrEndNode = nodeType === "input" || nodeType === "output"

  const currentNode = allNodes.find((n) => n.id === selectedNode)
  const showConfetti = (currentNode?.data as any)?.showConfetti || false
  const buttonLabel = (currentNode?.data as any)?.buttonLabel || "Next"
  const buttonTextColor = (currentNode?.data as any)?.buttonTextColor || "#ffffff"
  const buttonBgColor = (currentNode?.data as any)?.buttonBgColor || "#3b82f6"

  // Validation
  const validation = useMemo(() => {
    if (!currentNode) return null
    return validateNode(currentNode, allNodes, allEdges)
  }, [currentNode, allNodes, allEdges])

  const conditionValidation = useMemo(() => {
    if (!currentNode?.data.isConditional) return null
    return validateConditions(conditions, formFields, allNodes)
  }, [currentNode, conditions, formFields, allNodes])

  const handleConfettiChange = (checked: boolean) => {
    onConfettiChange(checked)
  }

  return (
    <aside className="h-full border-r bg-background p-4 overflow-y-auto">
      <div className="mb-4 flex items-center justify-between px-2">
        <h2 className="text-lg font-semibold">Inspector</h2>
        <Button onClick={onAddNode} size="sm">
          Add Node
        </Button>
      </div>

      <div className="mb-4 px-2">
        <Button onClick={onAutoLayout} variant="outline" className="w-full bg-transparent" size="sm">
          <Workflow className="mr-2 h-4 w-4" />
          Auto Layout
        </Button>
      </div>

      {selectedType === null && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">No Selection</CardTitle>
            <CardDescription>Click on the canvas or a node to view properties</CardDescription>
          </CardHeader>
        </Card>
      )}

      {selectedType === "canvas" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Canvas Properties</CardTitle>
            <CardDescription>View canvas settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="layout-direction">Layout Direction</Label>
              <Select value={layoutDirection} onValueChange={onLayoutDirectionChange}>
                <SelectTrigger id="layout-direction">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TB">Top to Bottom</SelectItem>
                  <SelectItem value="LR">Left to Right</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label htmlFor="canvas-bg">Background Color</Label>
              <Input id="canvas-bg" type="text" value="muted/20" disabled />
            </div>
            <Separator />
            <p className="text-xs text-muted-foreground">Canvas properties are read-only</p>
          </CardContent>
        </Card>
      )}

      {selectedType === "node" && selectedNode && (
        <div className="space-y-3">
          {/* Validation Alerts */}
          {validation && validation.errors.length > 0 && (
            <div className="space-y-2">
              {validation.errors.map((error, idx) => (
                <Alert key={idx} variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error.message}</AlertDescription>
                </Alert>
              ))}
            </div>
          )}

          {validation && validation.warnings.length > 0 && (
            <div className="space-y-2">
              {validation.warnings.map((warning, idx) => (
                <Alert key={idx}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{warning.message}</AlertDescription>
                </Alert>
              ))}
            </div>
          )}

          <Collapsible open={isBasicOpen} onOpenChange={setIsBasicOpen}>
            <Card>
              <CollapsibleTrigger className="w-full">
                <CardHeader className="p-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">Basic Properties</CardTitle>
                    <ChevronDown className={`h-4 w-4 transition-transform ${isBasicOpen ? "rotate-180" : ""}`} />
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="p-3 pt-0 space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="node-id" className="text-xs">
                      Node ID
                    </Label>
                    <Input id="node-id" type="text" value={selectedNode} disabled className="h-8" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="node-label" className="text-xs">
                      Label
                    </Label>
                    <Input
                      id="node-label"
                      type="text"
                      value={tempLabel}
                      onChange={(e) => onLabelChange(e.target.value)}
                      className="h-8"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="node-bg" className="text-xs">
                      Background Color
                    </Label>
                    <Input
                      id="node-bg"
                      type="color"
                      value={tempBgColor}
                      onChange={(e) => onBgColorChange(e.target.value)}
                      className="h-10"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button onClick={onSave} className="flex-1 h-8" size="sm">
                      Save
                    </Button>
                    <Button onClick={onDiscard} variant="outline" className="flex-1 h-8 bg-transparent" size="sm">
                      Discard
                    </Button>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {!isStartOrEndNode && (
            <>
              <Collapsible open={isFormFieldsOpen} onOpenChange={setIsFormFieldsOpen}>
                <Card>
                  <CollapsibleTrigger className="w-full">
                    <CardHeader className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-sm">Form Fields</CardTitle>
                            {formFields.length > 0 && (
                              <span className="text-xs text-muted-foreground">
                                {formFields.length} field{formFields.length !== 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <CardDescription className="text-xs">Configure node form fields</CardDescription>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${isFormFieldsOpen ? "rotate-180" : ""}`}
                        />
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="p-3 pt-0">
                      <FormFieldBuilder fields={formFields} onChange={onFormFieldsChange} />
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>

              <Collapsible open={isConditionalOpen} onOpenChange={setIsConditionalOpen}>
                <Card>
                  <CollapsibleTrigger className="w-full">
                    <CardHeader className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-sm">Conditional Branching</CardTitle>
                            {conditionValidation && conditionValidation.errors.length > 0 && (
                              <AlertCircle className="h-4 w-4 text-destructive" />
                            )}
                            {conditions.length > 0 && (
                              <span className="text-xs text-muted-foreground">
                                {conditions.length} condition{conditions.length !== 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <CardDescription className="text-xs">Define routing logic</CardDescription>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${isConditionalOpen ? "rotate-180" : ""}`}
                        />
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="p-3 pt-0">
                      <ConditionalBuilder
                        conditions={conditions}
                        formFields={formFields}
                        allNodes={allNodes}
                        currentNodeId={selectedNode}
                        onChange={onConditionsChange}
                      />
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            </>
          )}

          <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
            <Card>
              <CollapsibleTrigger className="w-full">
                <CardHeader className="p-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">Advanced Properties</CardTitle>
                    <ChevronDown className={`h-4 w-4 transition-transform ${isAdvancedOpen ? "rotate-180" : ""}`} />
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="p-3 pt-0 space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="button-label" className="text-xs">
                      Button Label
                    </Label>
                    <Input
                      id="button-label"
                      type="text"
                      value={buttonLabel}
                      onChange={(e) => onButtonLabelChange(e.target.value)}
                      placeholder="Next"
                      className="h-8"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="button-text-color" className="text-xs">
                      Button Text Color
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="button-text-color"
                        type="color"
                        value={buttonTextColor}
                        onChange={(e) => onButtonTextColorChange(e.target.value)}
                        className="h-10 w-20"
                      />
                      <Input
                        type="text"
                        value={buttonTextColor}
                        onChange={(e) => onButtonTextColorChange(e.target.value)}
                        placeholder="#ffffff"
                        className="h-10 flex-1"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="button-bg-color" className="text-xs">
                      Button Background Color
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="button-bg-color"
                        type="color"
                        value={buttonBgColor}
                        onChange={(e) => onButtonBgColorChange(e.target.value)}
                        className="h-10 w-20"
                      />
                      <Input
                        type="text"
                        value={buttonBgColor}
                        onChange={(e) => onButtonBgColorChange(e.target.value)}
                        placeholder="#3b82f6"
                        className="h-10 flex-1"
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between space-x-2">
                    <div className="space-y-0.5">
                      <Label htmlFor="confetti-toggle" className="text-xs">
                        Show Confetti
                      </Label>
                      <p className="text-xs text-muted-foreground">Display celebration animation on this node</p>
                    </div>
                    <Switch id="confetti-toggle" checked={showConfetti} onCheckedChange={handleConfettiChange} />
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        </div>
      )}
    </aside>
  )
}
