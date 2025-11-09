export type FormFieldType =
  | "text"
  | "number"
  | "date"
  | "email"
  | "textarea"
  | "single-choice"
  | "multiple-choice"
  | "text-display"

export interface FormFieldOption {
  id: string
  label: string
  value: string
}

export interface FormField {
  id: string
  type: FormFieldType
  label: string
  placeholder?: string
  required?: boolean
  options?: FormFieldOption[] // For choice fields
  defaultValue?: string
  htmlContent?: string // Stores HTML from Tiptap editor for text-display fields
  textColor?: string
  backgroundColor?: string
  fontSize?: string
  fontWeight?: string
  fontFamily?: string
  fontStyle?: "normal" | "italic"
  textDecoration?: "none" | "underline"
  textAlign?: "left" | "center" | "right" | "justify"
  lineHeight?: string
  listStyle?: "none" | "bullet" | "numbered"
  canvasBackgroundColor?: string // Background color for the entire text-display container
}

export interface NodeData {
  label: string
  formFields?: FormField[]
  // For conditional branching
  isConditional?: boolean
  conditions?: NodeCondition[]
  showConfetti?: boolean
  description?: string
  buttonLabel?: string
  buttonTextColor?: string
  buttonBgColor?: string
}

export interface NodeCondition {
  id: string
  fieldId: string // Which form field to check
  operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than"
  value: string
  targetNodeId?: string // Where to go if condition is met
}
