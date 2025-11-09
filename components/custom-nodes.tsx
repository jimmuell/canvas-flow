import { Handle, Position } from "@xyflow/react"
import type { NodeProps } from "@xyflow/react"
import type { FormField } from "@/lib/types"
import { Mail, Calendar, Hash, AlignLeft, List, CheckSquare } from "lucide-react"

function getFieldIcon(type: FormField["type"]) {
  switch (type) {
    case "email":
      return <Mail className="h-3 w-3" />
    case "date":
      return <Calendar className="h-3 w-3" />
    case "number":
      return <Hash className="h-3 w-3" />
    case "textarea":
      return <AlignLeft className="h-3 w-3" />
    case "single-choice":
      return <List className="h-3 w-3" />
    case "multiple-choice":
      return <CheckSquare className="h-3 w-3" />
    default:
      return <AlignLeft className="h-3 w-3" />
  }
}

export function CustomNode({ data, selected }: NodeProps) {
  const formFields = (data.formFields || []) as FormField[]
  const hasFields = formFields.length > 0

  return (
    <div
      className={`px-4 py-3 shadow-md rounded-lg min-w-[150px] ${selected ? "ring-2 ring-blue-500" : ""}`}
      style={{ backgroundColor: data.backgroundColor || "#ffffff" }}
    >
      <Handle type="target" position={Position.Top} />

      <div className="font-semibold text-sm mb-2">{data.label}</div>

      {hasFields && (
        <div className="space-y-1.5 mt-2 pt-2 border-t border-gray-200">
          {formFields.map((field, index) => (
            <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
              {getFieldIcon(field.type)}
              <span className="truncate max-w-[120px]">{field.label}</span>
              {field.required && <span className="text-red-500">*</span>}
            </div>
          ))}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

export function InputNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-4 py-3 shadow-md rounded-lg min-w-[120px] ${
        selected ? "ring-2 ring-blue-500" : "ring-2 ring-green-500"
      }`}
      style={{ backgroundColor: data.backgroundColor || "#d4edda" }}
    >
      <Handle type="source" position={Position.Bottom} />
      <div className="font-semibold text-sm">{data.label}</div>
    </div>
  )
}

export function OutputNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-4 py-3 shadow-md rounded-lg min-w-[120px] ${
        selected ? "ring-2 ring-blue-500" : "ring-2 ring-red-500"
      }`}
      style={{ backgroundColor: data.backgroundColor || "#f8d7da" }}
    >
      <Handle type="target" position={Position.Top} />
      <div className="font-semibold text-sm">{data.label}</div>
    </div>
  )
}
