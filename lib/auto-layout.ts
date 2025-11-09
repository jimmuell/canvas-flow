import type { Node, Edge } from "@xyflow/react"
import dagre from "dagre"

export type LayoutDirection = "TB" | "LR" // TB = top-bottom, LR = left-right

const defaultNodeWidth = 300
const defaultNodeHeight = 100

export function getLayoutedElements(nodes: Node[], edges: Edge[], direction: LayoutDirection = "TB") {
  const dagreGraph = new dagre.graphlib.Graph()
  dagreGraph.setDefaultEdgeLabel(() => ({}))

  const isHorizontal = direction === "LR"
  dagreGraph.setGraph({
    rankdir: direction,
    nodesep: 80, // horizontal spacing between nodes
    ranksep: 75, // reduced vertical spacing from 150 to 75 (half)
  })

  nodes.forEach((node) => {
    const width = node.measured?.width || defaultNodeWidth
    const height = node.measured?.height || defaultNodeHeight
    dagreGraph.setNode(node.id, { width, height })
  })

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target)
  })

  dagre.layout(dagreGraph)

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id)
    const width = node.measured?.width || defaultNodeWidth
    const height = node.measured?.height || defaultNodeHeight

    return {
      ...node,
      position: {
        x: nodeWithPosition.x - width / 2,
        y: nodeWithPosition.y - height / 2,
      },
    }
  })

  return { nodes: layoutedNodes, edges }
}
