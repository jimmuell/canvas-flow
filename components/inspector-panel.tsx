"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Workflow } from "lucide-react"
import type { Node } from "@xyflow/react"

interface InspectorPanelProps {
  selectedType: "canvas" | "node" | null
  selectedNode: string | null
  allNodes: Node[]
  layoutDirection: "TB" | "LR"
  onLayoutDirectionChange: (value: "TB" | "LR") => void
  onAddNode: () => void
  onAutoLayout: () => void
}

export function InspectorPanel({
  selectedType,
  selectedNode,
  allNodes,
  layoutDirection,
  onLayoutDirectionChange,
  onAddNode,
  onAutoLayout,
}: InspectorPanelProps) {
  const currentNode = allNodes.find((n) => n.id === selectedNode)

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

      <div className="space-y-4">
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
              <CardDescription>Manage canvas settings</CardDescription>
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
            </CardContent>
          </Card>
        )}

        {selectedType === "node" && selectedNode && currentNode && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Node Selected</CardTitle>
              <CardDescription>Use the properties panel to edit this node</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="space-y-2">
                <Label className="text-sm">Node ID</Label>
                <Input type="text" value={selectedNode} disabled />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Label</Label>
                <Input type="text" value={(currentNode.data.label as string) || ""} disabled />
              </div>
              <p className="text-xs text-muted-foreground pt-2">
                The properties panel will slide out from the right to edit this node.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </aside>
  )
}
