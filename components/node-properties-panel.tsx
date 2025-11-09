"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { X, Trash2, ChevronDown, AlertCircle, AlertTriangle } from "lucide-react"
import { FormFieldBuilder } from "@/components/form-field-builder"
import { ConditionalBuilder } from "@/components/conditional-builder"
import type { FormField, NodeCondition } from "@/lib/types"
import type { Node, Edge } from "@xyflow/react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { useState, useMemo } from "react"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { validateNode, validateConditions } from "@/lib/validation"

interface NodePropertiesPanelProps {
  isOpen: boolean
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
  onLabelChange: (value: string) => void
  onBgColorChange: (value: string) => void
  onClose: () => void
  onDeleteNode: () => void
  onConfettiChange: (checked: boolean) => void
  onButtonLabelChange: (value: string) => void
  onButtonTextColorChange: (value: string) => void
  onButtonBgColorChange: (value: string) => void
}

export function NodePropertiesPanel({
  isOpen,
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
  onLabelChange,
  onBgColorChange,
  onClose,
  onDeleteNode,
  onConfettiChange,
  onButtonLabelChange,
  onButtonTextColorChange,
  onButtonBgColorChange,
}: NodePropertiesPanelProps) {
  const [isGeneralOpen, setIsGeneralOpen] = useState(true)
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

  const canDeleteNode = nodeType !== "input" && nodeType !== "output"

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/20 z-40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Slide-out Panel */}
      <aside
        className={`fixed right-0 top-0 h-full w-[480px] bg-background border-l shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-muted/20">
          <h2 className="text-lg font-semibold">Node Properties</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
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

            {/* General Information */}
            <Collapsible open={isGeneralOpen} onOpenChange={setIsGeneralOpen}>
              <Card>
                <CollapsibleTrigger className="w-full">
                  <CardHeader className="p-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">General Information</CardTitle>
                      <ChevronDown className={`h-4 w-4 transition-transform ${isGeneralOpen ? "rotate-180" : ""}`} />
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="p-4 pt-0 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="node-id" className="text-sm">
                        Node ID
                      </Label>
                      <Input id="node-id" type="text" value={selectedNode || ""} disabled />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="node-type" className="text-sm">
                        Node Type
                      </Label>
                      <Input
                        id="node-type"
                        type="text"
                        value={nodeType === "input" ? "Start Node" : nodeType === "output" ? "End Node" : "Process Node"}
                        disabled
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="node-label" className="text-sm">
                        Label
                      </Label>
                      <Input
                        id="node-label"
                        type="text"
                        value={tempLabel}
                        onChange={(e) => onLabelChange(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="node-bg" className="text-sm">
                        Background Color
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="node-bg"
                          type="color"
                          value={tempBgColor}
                          onChange={(e) => onBgColorChange(e.target.value)}
                          className="w-20"
                        />
                        <Input
                          type="text"
                          value={tempBgColor}
                          onChange={(e) => onBgColorChange(e.target.value)}
                          placeholder="#ffffff"
                          className="flex-1"
                        />
                      </div>
                    </div>

                    {nodePosition && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-sm">Position X</Label>
                          <Input type="text" value={Math.round(nodePosition.x)} disabled />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm">Position Y</Label>
                          <Input type="text" value={Math.round(nodePosition.y)} disabled />
                        </div>
                      </div>
                    )}

                    {nodeWidth && nodeHeight && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-sm">Width</Label>
                          <Input type="text" value={Math.round(nodeWidth)} disabled />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm">Height</Label>
                          <Input type="text" value={Math.round(nodeHeight)} disabled />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                      Changes are saved automatically
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* Form Fields */}
            {!isStartOrEndNode && (
              <Collapsible open={isFormFieldsOpen} onOpenChange={setIsFormFieldsOpen}>
                <Card>
                  <CollapsibleTrigger className="w-full">
                    <CardHeader className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-base">Form Fields</CardTitle>
                            {formFields.length > 0 && (
                              <span className="text-sm text-muted-foreground">
                                {formFields.length} field{formFields.length !== 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${isFormFieldsOpen ? "rotate-180" : ""}`}
                        />
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="p-4 pt-0">
                      <FormFieldBuilder fields={formFields} onChange={onFormFieldsChange} />
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            )}

            {/* Conditional Branching */}
            {!isStartOrEndNode && (
              <Collapsible open={isConditionalOpen} onOpenChange={setIsConditionalOpen}>
                <Card>
                  <CollapsibleTrigger className="w-full">
                    <CardHeader className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-base">Conditional Branching</CardTitle>
                            {conditionValidation && conditionValidation.errors.length > 0 && (
                              <AlertCircle className="h-4 w-4 text-destructive" />
                            )}
                            {conditions.length > 0 && (
                              <span className="text-sm text-muted-foreground">
                                {conditions.length} condition{conditions.length !== 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${isConditionalOpen ? "rotate-180" : ""}`}
                        />
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="p-4 pt-0">
                      <ConditionalBuilder
                        conditions={conditions}
                        formFields={formFields}
                        allNodes={allNodes}
                        currentNodeId={selectedNode || ""}
                        onChange={onConditionsChange}
                      />
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            )}

            {/* Advanced Properties */}
            <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
              <Card>
                <CollapsibleTrigger className="w-full">
                  <CardHeader className="p-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Advanced Properties</CardTitle>
                      <ChevronDown className={`h-4 w-4 transition-transform ${isAdvancedOpen ? "rotate-180" : ""}`} />
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="p-4 pt-0 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="button-label" className="text-sm">
                        Button Label
                      </Label>
                      <Input
                        id="button-label"
                        type="text"
                        value={buttonLabel}
                        onChange={(e) => onButtonLabelChange(e.target.value)}
                        placeholder="Next"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="button-text-color" className="text-sm">
                        Button Text Color
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="button-text-color"
                          type="color"
                          value={buttonTextColor}
                          onChange={(e) => onButtonTextColorChange(e.target.value)}
                          className="w-20"
                        />
                        <Input
                          type="text"
                          value={buttonTextColor}
                          onChange={(e) => onButtonTextColorChange(e.target.value)}
                          placeholder="#ffffff"
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="button-bg-color" className="text-sm">
                        Button Background Color
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="button-bg-color"
                          type="color"
                          value={buttonBgColor}
                          onChange={(e) => onButtonBgColorChange(e.target.value)}
                          className="w-20"
                        />
                        <Input
                          type="text"
                          value={buttonBgColor}
                          onChange={(e) => onButtonBgColorChange(e.target.value)}
                          placeholder="#3b82f6"
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between space-x-2">
                      <div className="space-y-0.5">
                        <Label htmlFor="confetti-toggle" className="text-sm">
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
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-muted/20">
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              Close
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={onDeleteNode}
              disabled={!canDeleteNode}
              title={!canDeleteNode ? "Start and End nodes cannot be deleted" : "Delete this node"}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Node
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}

