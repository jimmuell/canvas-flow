"use client"

import type React from "react"
import {
  ReactFlow,
  type Node,
  type Edge,
  type Connection,
  Controls,
  Background,
  MiniMap,
  useReactFlow,
  type Viewport,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useState, useEffect, useMemo } from "react"
import { CustomNode, InputNode, OutputNode } from "@/components/custom-nodes"
import { CustomEdge } from "@/components/custom-edge" // Import custom edge component

interface FlowCanvasProps {
  nodes: Node[]
  edges: Edge[]
  onNodesChange: any
  onEdgesChange: any
  onNodeClick: (event: React.MouseEvent, node: Node) => void
  onPaneClick: () => void
  onConnect?: (connection: Connection) => void
  defaultViewport?: Viewport // Added defaultViewport prop
  onViewportChange?: (viewport: Viewport) => void // Added viewport change callback
}

function FlowContent({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  onPaneClick,
  onConnect,
}: FlowCanvasProps) {
  const { getZoom } = useReactFlow()
  const [zoom, setZoom] = useState(100)

  useEffect(() => {
    const updateZoom = () => {
      const currentZoom = getZoom()
      setZoom(Math.round(currentZoom * 100))
    }

    updateZoom()
    const interval = setInterval(updateZoom, 100)

    return () => clearInterval(interval)
  }, [getZoom])

  return (
    <>
      <Controls />
      <Background />
      <MiniMap nodeStrokeWidth={3} zoomable pannable nodeColor={() => "#3b82f6"} style={{ backgroundColor: "white" }} />
      <div className="absolute top-4 right-4 bg-background border rounded-md px-3 py-1.5 text-sm font-medium shadow-sm">
        {zoom}%
      </div>
    </>
  )
}

export function FlowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  onPaneClick,
  onConnect,
  defaultViewport, // Destructure defaultViewport
  onViewportChange, // Destructure onViewportChange
}: FlowCanvasProps) {
  const nodeTypes = useMemo(
    () => ({
      default: CustomNode,
      input: InputNode,
      output: OutputNode,
    }),
    [],
  )

  const edgeTypes = useMemo(
    () => ({
      default: CustomEdge,
    }),
    [],
  )

  const handleMove = (_event: any, viewport: Viewport) => {
    if (onViewportChange) {
      onViewportChange(viewport)
    }
  }

  useEffect(() => {
    const handleDeleteEdge = (event: any) => {
      const { edgeId } = event.detail
      onEdgesChange([{ type: "remove", id: edgeId }])
    }

    window.addEventListener("deleteEdge", handleDeleteEdge)
    return () => {
      window.removeEventListener("deleteEdge", handleDeleteEdge)
    }
  }, [onEdgesChange])

  return (
    <main className="h-full w-full bg-[#fafafa]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onConnect={onConnect}
        onMove={handleMove}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultViewport={defaultViewport}
      >
        <FlowContent
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onConnect={onConnect}
        />
      </ReactFlow>
    </main>
  )
}
