import type { Node, Edge } from "@xyflow/react"
import type { FormField, NodeCondition, NodeData } from "@/lib/types"

export interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
  warnings: ValidationWarning[]
}

export interface ValidationError {
  type: "missing_field" | "missing_node" | "no_conditions" | "circular_reference"
  message: string
  conditionId?: string
  fieldId?: string
}

export interface ValidationWarning {
  type: "orphaned_node" | "dead_end" | "unreachable"
  message: string
  nodeId?: string
}

export function validateConditions(
  conditions: NodeCondition[],
  formFields: FormField[],
  allNodes: Node[],
): Pick<ValidationResult, "errors"> {
  const errors: ValidationError[] = []
  const fieldIds = new Set(formFields.map((f) => f.id))
  const nodeIds = new Set(allNodes.map((n) => n.id))

  conditions.forEach((condition) => {
    // Check if referenced field exists
    if (!fieldIds.has(condition.fieldId)) {
      errors.push({
        type: "missing_field",
        message: `Condition references non-existent field`,
        conditionId: condition.id,
        fieldId: condition.fieldId,
      })
    }

    // Check if target node exists
    if (condition.targetNodeId && !nodeIds.has(condition.targetNodeId)) {
      errors.push({
        type: "missing_node",
        message: `Condition points to deleted node`,
        conditionId: condition.id,
      })
    }
  })

  return { errors }
}

export function validateNode(node: Node, allNodes: Node[], allEdges: Edge[]): ValidationResult {
  const errors: ValidationError[] = []
  const warnings: ValidationWarning[] = []
  const data = node.data as NodeData

  // Validate conditions if node is conditional
  if (data.isConditional) {
    const conditions = data.conditions || []

    if (conditions.length === 0) {
      errors.push({
        type: "no_conditions",
        message: "Conditional node must have at least one condition",
      })
    }

    const conditionValidation = validateConditions(conditions, data.formFields || [], allNodes)
    errors.push(...conditionValidation.errors)
  }

  // Check for orphaned nodes (no incoming edges) except Input nodes
  if (node.type !== "input") {
    const hasIncoming = allEdges.some((edge) => edge.target === node.id)
    if (!hasIncoming) {
      warnings.push({
        type: "orphaned_node",
        message: "Node has no incoming connections",
        nodeId: node.id,
      })
    }
  }

  // Check for dead-end nodes (no outgoing edges) except Output nodes
  if (node.type !== "output") {
    const hasOutgoing = allEdges.some((edge) => edge.source === node.id)
    if (!hasOutgoing && !data.isConditional) {
      warnings.push({
        type: "dead_end",
        message: "Node has no outgoing connections",
        nodeId: node.id,
      })
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  }
}
