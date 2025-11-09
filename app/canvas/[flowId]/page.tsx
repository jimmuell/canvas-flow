"use client"

import type React from "react"
import { useNodesState, useEdgesState, type Node, type Edge, addEdge, type Connection, type Viewport } from "@xyflow/react"
import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import { CanvasHeader } from "@/components/canvas-header"
import { InspectorPanel } from "@/components/inspector-panel"
import { NodePropertiesPanel } from "@/components/node-properties-panel"
import { FlowCanvas } from "@/components/flow-canvas"
import { PreviewModal } from "@/components/preview-modal"
import { getCurrentUser, getFlow, updateFlow, updateFlowName, updateFlowViewport } from "@/lib/auth"
import { getLayoutedElements, type LayoutDirection } from "@/lib/auto-layout"
import { useToast } from "@/hooks/use-toast"
import type { FormField, NodeCondition } from "@/lib/types"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

export default function CanvasPage() {
  const router = useRouter()
  const params = useParams()
  const flowId = params.flowId as string
  const { toast } = useToast()

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<"canvas" | "node" | null>(null)
  const [tempLabel, setTempLabel] = useState("")
  const [tempBgColor, setTempBgColor] = useState("#ffffff")
  const [flowName, setFlowName] = useState("")
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [layoutDirection, setLayoutDirection] = useState<LayoutDirection>("TB")
  const [tempFormFields, setTempFormFields] = useState<FormField[]>([])
  const [tempConditions, setTempConditions] = useState<NodeCondition[]>([])
  const [defaultViewport, setDefaultViewport] = useState<Viewport | undefined>(undefined)
  const [sidebarSize, setSidebarSize] = useState<number>(20)
  const viewportTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load saved sidebar width on mount
  useEffect(() => {
    const saved = localStorage.getItem("canvasflow-sidebar-width")
    if (saved) {
      setSidebarSize(Number.parseFloat(saved))
    }
  }, [])

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth")
      return
    }

    const flow = getFlow(flowId)
    if (!flow) {
      router.push("/dashboard")
      return
    }

    if (flow.userId !== user.id) {
      router.push("/dashboard")
      return
    }

    setFlowName(flow.name)
    setNodes(flow.nodes)
    setEdges(flow.edges)
    setDefaultViewport(flow.viewport || { x: 0, y: 0, zoom: 1 })
    setLoading(false)
  }, [flowId, router, setNodes, setEdges])

  useEffect(() => {
    if (!loading) {
      setIsSaving(true)
      const timer = setTimeout(() => {
        updateFlow(flowId, nodes, edges)
        setIsSaving(false)
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [nodes, edges, flowId, loading])

  useEffect(() => {
    if (selectedType === "node" && selectedNode) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode) {
            return {
              ...node,
              data: {
                ...node.data,
                formFields: tempFormFields,
              },
            }
          }
          return node
        }),
      )
    }
  }, [tempFormFields, selectedNode, selectedType, setNodes])

  useEffect(() => {
    if (selectedType === "node" && selectedNode) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode) {
            return {
              ...node,
              data: {
                ...node.data,
                conditions: tempConditions,
                isConditional: tempConditions.length > 0,
              },
            }
          }
          return node
        }),
      )
    }
  }, [tempConditions, selectedNode, selectedType, setNodes])

  const onConnect = useCallback((connection: Connection) => setEdges((eds) => addEdge(connection, eds)), [setEdges])

  const handleAddNode = () => {
    const newId = String(nodes.length + 1)
    const newNode = {
      id: newId,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { label: `Node ${newId}` },
    }
    setNodes((nds) => [...nds, newNode])
  }

  const handleNodeClick = (_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node.id)
    setSelectedType("node")
    setTempLabel((node.data.label as string) || "")
    setTempBgColor(node.style?.backgroundColor || "#ffffff")
    setTempFormFields((node.data.formFields as FormField[]) || [])
    setTempConditions((node.data.conditions as NodeCondition[]) || [])
    setTempButtonLabel((node.data.buttonLabel as string) || "")
    setTempButtonTextColor((node.data.buttonTextColor as string) || "#000000")
    setTempButtonBgColor((node.data.buttonBgColor as string) || "#ffffff")
  }

  const handlePaneClick = () => {
    setSelectedNode(null)
    setSelectedType("canvas")
  }

  const handleAutoLayout = useCallback(() => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(nodes, edges, layoutDirection)
    setNodes(layoutedNodes)
    setEdges(layoutedEdges)

    toast({
      title: "Layout Applied",
      description: `Nodes arranged in ${layoutDirection === "TB" ? "top-to-bottom" : "left-to-right"} layout.`,
    })
  }, [nodes, edges, layoutDirection, setNodes, setEdges, toast])

  const handleLabelChange = (value: string) => {
    setTempLabel(value)
    if (selectedType === "node" && selectedNode) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode) {
            return {
              ...node,
              data: {
                ...node.data,
                label: value,
              },
            }
          }
          return node
        }),
      )
    }
  }

  const handleBgColorChange = (value: string) => {
    setTempBgColor(value)
    if (selectedType === "node" && selectedNode) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode) {
            return {
              ...node,
              data: {
                ...node.data,
                backgroundColor: value,
              },
              style: { ...node.style, backgroundColor: value },
            }
          }
          return node
        }),
      )
    }
  }

  const selectedNodeData = selectedNode ? nodes.find((n) => n.id === selectedNode) : null

  const handleRenameFlow = (newName: string) => {
    updateFlowName(flowId, newName)
    setFlowName(newName)
    toast({
      title: "Flow renamed",
      description: `Flow renamed to "${newName}"`,
    })
  }

  const handleViewportChange = useCallback(
    (viewport: Viewport) => {
      if (viewportTimeoutRef.current) {
        clearTimeout(viewportTimeoutRef.current)
      }

      viewportTimeoutRef.current = setTimeout(() => {
        updateFlowViewport(flowId, viewport)
      }, 1000)
    },
    [flowId],
  )

  const handleConfettiChange = (checked: boolean) => {
    if (selectedType === "node" && selectedNode) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode) {
            return {
              ...node,
              data: {
                ...node.data,
                showConfetti: checked,
              },
            }
          }
          return node
        }),
      )
    }
  }

  const handleButtonLabelChange = (value: string) => {
    if (selectedType === "node" && selectedNode) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode) {
            return {
              ...node,
              data: {
                ...node.data,
                buttonLabel: value,
              },
            }
          }
          return node
        }),
      )
    }
  }

  const handleButtonTextColorChange = (value: string) => {
    if (selectedType === "node" && selectedNode) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode) {
            return {
              ...node,
              data: {
                ...node.data,
                buttonTextColor: value,
              },
            }
          }
          return node
        }),
      )
    }
  }

  const handleButtonBgColorChange = (value: string) => {
    if (selectedType === "node" && selectedNode) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode) {
            return {
              ...node,
              data: {
                ...node.data,
                buttonBgColor: value,
              },
            }
          }
          return node
        }),
      )
    }
  }

  const handleDeleteNode = () => {
    if (selectedType === "node" && selectedNode) {
      // Don't allow deletion of input/output nodes
      const nodeToDelete = nodes.find((n) => n.id === selectedNode)
      if (nodeToDelete?.type === "input" || nodeToDelete?.type === "output") {
        toast({
          title: "Cannot Delete",
          description: "Start and End nodes cannot be deleted.",
          variant: "destructive",
        })
        return
      }

      // Remove the node and its connected edges
      setNodes((nds) => nds.filter((n) => n.id !== selectedNode))
      setEdges((eds) => eds.filter((e) => e.source !== selectedNode && e.target !== selectedNode))
      
      // Close the properties panel and reset selection
      setSelectedNode(null)
      setSelectedType("canvas")

      toast({
        title: "Node Deleted",
        description: "The node and its connections have been removed.",
      })
    }
  }

  const handleCloseNodePanel = () => {
    setSelectedNode(null)
    setSelectedType("canvas")
  }

  const [tempButtonLabel, setTempButtonLabel] = useState("")
  const [tempButtonTextColor, setTempButtonTextColor] = useState("#000000")
  const [tempButtonBgColor, setTempButtonBgColor] = useState("#ffffff")

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p className="text-muted-foreground">Loading flow...</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen w-full flex-col">
      <CanvasHeader
        flowName={flowName}
        isSaving={isSaving}
        onPreview={() => setIsPreviewOpen(true)}
        onRename={handleRenameFlow}
      />

      <ResizablePanelGroup direction="horizontal" className="flex-1">
        <ResizablePanel
          defaultSize={sidebarSize}
          minSize={15}
          maxSize={35}
          className="border-r bg-background"
          onResize={(size) => {
            setSidebarSize(size)
            localStorage.setItem("canvasflow-sidebar-width", size.toString())
          }}
        >
          <InspectorPanel
            selectedType={selectedType}
            selectedNode={selectedNode}
            allNodes={nodes}
            layoutDirection={layoutDirection}
            onLayoutDirectionChange={setLayoutDirection}
            onAddNode={handleAddNode}
            onAutoLayout={handleAutoLayout}
          />
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={80} minSize={65} className="h-full">
          <FlowCanvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            onPaneClick={handlePaneClick}
            onConnect={onConnect}
            defaultViewport={defaultViewport}
            onViewportChange={handleViewportChange}
          />
        </ResizablePanel>
      </ResizablePanelGroup>

      <NodePropertiesPanel
        isOpen={selectedType === "node"}
        selectedNode={selectedNode}
        tempLabel={tempLabel}
        tempBgColor={tempBgColor}
        nodePosition={selectedNodeData?.position ?? null}
        nodeWidth={selectedNodeData?.measured?.width ?? null}
        nodeHeight={selectedNodeData?.measured?.height ?? null}
        nodeType={selectedNodeData?.type ?? null}
        formFields={tempFormFields}
        conditions={tempConditions}
        allNodes={nodes}
        allEdges={edges}
        onFormFieldsChange={setTempFormFields}
        onConditionsChange={setTempConditions}
        onLabelChange={handleLabelChange}
        onBgColorChange={handleBgColorChange}
        onClose={handleCloseNodePanel}
        onDeleteNode={handleDeleteNode}
        onConfettiChange={handleConfettiChange}
        onButtonLabelChange={handleButtonLabelChange}
        onButtonTextColorChange={handleButtonTextColorChange}
        onButtonBgColorChange={handleButtonBgColorChange}
      />

      <PreviewModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        nodes={nodes}
        edges={edges}
        flowName={flowName}
      />
    </div>
  )
}
