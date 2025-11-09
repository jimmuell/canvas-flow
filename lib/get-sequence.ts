import type { Edge } from "@xyflow/react"

/**
 * Traverses edges starting from a given node ID and returns an ordered array of node IDs
 * following the source → target connections
 */
export function getSequence(edges: Edge[], startId: string): string[] {
  const sequence: string[] = [startId]
  const visited = new Set<string>([startId])
  let currentId = startId

  // Keep following edges until we can't find any more connections
  while (true) {
    // Find the next edge where current node is the source
    const nextEdge = edges.find((edge) => edge.source === currentId && !visited.has(edge.target))

    if (!nextEdge) {
      // No more connections, we're done
      break
    }

    // Add the target node to sequence
    sequence.push(nextEdge.target)
    visited.add(nextEdge.target)
    currentId = nextEdge.target
  }

  return sequence
}

/**
 * Finds the start node (node with type "input" or labeled "Start")
 * Falls back to the first node if no start node is found
 */
export function findStartNode(nodes: { id: string; type?: string; data: { label?: string } }[]): string | null {
  // Try to find a node with type "input"
  const inputNode = nodes.find((node) => node.type === "input")
  if (inputNode) return inputNode.id

  // Try to find a node labeled "Start"
  const startNode = nodes.find((node) => node.data.label?.toLowerCase() === "start")
  if (startNode) return startNode.id

  // Fall back to first node
  return nodes.length > 0 ? nodes[0].id : null
}
