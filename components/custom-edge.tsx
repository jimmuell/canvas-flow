"use client"

import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps } from "@xyflow/react"
import { X } from "lucide-react"
import { useState } from "react"

export function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            fontSize: 12,
            pointerEvents: "all",
          }}
          className="nodrag nopan"
        >
          <button
            className="flex h-6 w-6 items-center justify-center rounded-full bg-white border-2 border-gray-300 shadow-md hover:border-red-500 transition-colors"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={(event) => {
              event.stopPropagation()
              // Dispatch a custom event to delete the edge
              window.dispatchEvent(
                new CustomEvent("deleteEdge", {
                  detail: { edgeId: id },
                }),
              )
            }}
          >
            <X className={`h-3 w-3 ${isHovered ? "text-red-500" : "text-gray-500"}`} />
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  )
}
