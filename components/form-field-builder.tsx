"use client"

import { useState, useMemo } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Plus, GripVertical, Pencil, Search, X } from "lucide-react"
import type { FormField, FormFieldType, FormFieldOption } from "@/lib/types"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

interface FormFieldBuilderProps {
  fields: FormField[]
  onChange: (fields: FormField[]) => void
}

export function FormFieldBuilder({ fields, onChange }: FormFieldBuilderProps) {
  const router = useRouter()
  const params = useParams()
  const flowId = params.flowId as string
  const [expandedFieldId, setExpandedFieldId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState<FormFieldType | "all">("all")

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  // Filter fields based on search and type
  const filteredFields = useMemo(() => {
    return fields.filter((field) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        field.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        field.placeholder?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        field.type.toLowerCase().includes(searchQuery.toLowerCase())

      // Type filter
      const matchesType = typeFilter === "all" || field.type === typeFilter

      return matchesSearch && matchesType
    })
  }, [fields, searchQuery, typeFilter])

  // Clear search
  const clearSearch = () => {
    setSearchQuery("")
    setTypeFilter("all")
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over || active.id === over.id) return

    const oldIndex = fields.findIndex((field) => field.id === active.id)
    const newIndex = fields.findIndex((field) => field.id === over.id)

    if (oldIndex !== -1 && newIndex !== -1) {
      const newFields = arrayMove(fields, oldIndex, newIndex)
      onChange(newFields)
    }
  }

  const addField = () => {
    const newField: FormField = {
      id: `field-${Date.now()}`,
      type: "text",
      label: "New Field",
      required: false,
    }
    onChange([...fields, newField])
    setExpandedFieldId(newField.id)
  }

  const updateField = (id: string, updates: Partial<FormField>) => {
    onChange(fields.map((field) => (field.id === id ? { ...field, ...updates } : field)))
  }

  const deleteField = (id: string) => {
    onChange(fields.filter((field) => field.id !== id))
  }

  const addOption = (fieldId: string) => {
    const field = fields.find((f) => f.id === fieldId)
    if (!field) return

    const newOption: FormFieldOption = {
      id: `option-${Date.now()}`,
      label: "New Option",
      value: `option-${Date.now()}`,
    }

    const updatedOptions = [...(field.options || []), newOption]
    updateField(fieldId, { options: updatedOptions })
  }

  const updateOption = (fieldId: string, optionId: string, updates: Partial<FormFieldOption>) => {
    const field = fields.find((f) => f.id === fieldId)
    if (!field || !field.options) return

    const updatedOptions = field.options.map((opt) => (opt.id === optionId ? { ...opt, ...updates } : opt))
    updateField(fieldId, { options: updatedOptions })
  }

  const deleteOption = (fieldId: string, optionId: string) => {
    const field = fields.find((f) => f.id === fieldId)
    if (!field || !field.options) return

    const updatedOptions = field.options.filter((opt) => opt.id !== optionId)
    updateField(fieldId, { options: updatedOptions })
  }

  return (
    <div className="space-y-3">
      {/* Search and Filter Controls */}
      {fields.length > 0 && (
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search fields..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 pl-8 pr-8"
            />
            {(searchQuery || typeFilter !== "all") && (
              <button
                onClick={clearSearch}
                className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <Select value={typeFilter} onValueChange={(value: FormFieldType | "all") => setTypeFilter(value)}>
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="text">Text Input</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="number">Number</SelectItem>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="textarea">Text Area</SelectItem>
              <SelectItem value="single-choice">Single Choice</SelectItem>
              <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
              <SelectItem value="text-display">Text Display</SelectItem>
            </SelectContent>
          </Select>

          {/* Result count */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {filteredFields.length === fields.length
                ? `${fields.length} field${fields.length !== 1 ? "s" : ""}`
                : `${filteredFields.length} of ${fields.length} field${fields.length !== 1 ? "s" : ""}`}
            </span>
            {(searchQuery || typeFilter !== "all") && (
              <button onClick={clearSearch} className="text-primary hover:underline">
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Field List */}
      {filteredFields.length > 0 ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filteredFields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
            {filteredFields.map((field, index) => (
              <SortableFieldCard
                key={field.id}
                field={field}
                index={index}
                expandedFieldId={expandedFieldId}
                setExpandedFieldId={setExpandedFieldId}
                updateField={updateField}
                deleteField={deleteField}
                addOption={addOption}
                updateOption={updateOption}
                deleteOption={deleteOption}
                flowId={flowId}
                router={router}
              />
            ))}
          </SortableContext>
        </DndContext>
      ) : fields.length > 0 ? (
        // No results state
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Search className="h-12 w-12 text-muted-foreground/50 mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No fields found</p>
          <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filter</p>
          <Button variant="link" size="sm" onClick={clearSearch} className="mt-2">
            Clear filters
          </Button>
        </div>
      ) : null}

      {/* Add Field Button */}
      <Button variant="outline" className="w-full bg-transparent" size="sm" onClick={addField}>
        <Plus className="h-4 w-4 mr-2" />
        Add Form Field
      </Button>
    </div>
  )
}

interface SortableFieldCardProps {
  field: FormField
  index: number
  expandedFieldId: string | null
  setExpandedFieldId: (id: string | null) => void
  updateField: (id: string, updates: Partial<FormField>) => void
  deleteField: (id: string) => void
  addOption: (fieldId: string) => void
  updateOption: (fieldId: string, optionId: string, updates: Partial<FormFieldOption>) => void
  deleteOption: (fieldId: string, optionId: string) => void
  flowId: string
  router: any
}

function SortableFieldCard({
  field,
  index,
  expandedFieldId,
  setExpandedFieldId,
  updateField,
  deleteField,
  addOption,
  updateOption,
  deleteOption,
  flowId,
  router,
}: SortableFieldCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style}>
      <Card className="overflow-hidden">
        <CardHeader
          className="cursor-pointer p-3 hover:bg-muted/50"
          onClick={() => setExpandedFieldId(expandedFieldId === field.id ? null : field.id)}
        >
          <div className="flex items-center gap-2">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing touch-none"
              aria-label="Drag to reorder"
              onClick={(e) => e.stopPropagation()}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
            <CardTitle className="text-sm flex-1">
              {field.label} ({field.type})
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={(e) => {
                e.stopPropagation()
                deleteField(field.id)
              }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>

        {expandedFieldId === field.id && (
          <CardContent className="p-3 pt-0 space-y-3 border-t">
              <div className="space-y-2">
                <Label htmlFor={`field-label-${field.id}`} className="text-xs">
                  Field Label
                </Label>
                <Input
                  id={`field-label-${field.id}`}
                  value={field.label}
                  onChange={(e) => updateField(field.id, { label: e.target.value })}
                  className="h-8"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`field-type-${field.id}`} className="text-xs">
                  Field Type
                </Label>
                <Select
                  value={field.type}
                  onValueChange={(value: FormFieldType) => updateField(field.id, { type: value })}
                >
                  <SelectTrigger id={`field-type-${field.id}`} className="h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text Input</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="textarea">Text Area</SelectItem>
                    <SelectItem value="single-choice">Single Choice</SelectItem>
                    <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                    <SelectItem value="text-display">Text Display</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(field.type === "text" ||
                field.type === "email" ||
                field.type === "textarea" ||
                field.type === "text-display") && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`field-placeholder-${field.id}`} className="text-xs">
                      {field.type === "text-display" ? "Content" : "Placeholder"}
                    </Label>
                    {field.type === "text-display" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2"
                        onClick={() => router.push(`/canvas/${flowId}/edit-text/${field.id}`)}
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        <span className="text-xs">Style</span>
                      </Button>
                    )}
                  </div>
                  {field.type === "text-display" ? (
                    <Textarea
                      id={`field-placeholder-${field.id}`}
                      value={field.placeholder || ""}
                      onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                      placeholder="Add your text content here..."
                      rows={4}
                    />
                  ) : (
                    <Input
                      id={`field-placeholder-${field.id}`}
                      value={field.placeholder || ""}
                      onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                      className="h-8"
                    />
                  )}
                </div>
              )}

              {field.type !== "text-display" && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`field-required-${field.id}`}
                    checked={field.required || false}
                    onCheckedChange={(checked) => updateField(field.id, { required: checked as boolean })}
                  />
                  <Label htmlFor={`field-required-${field.id}`} className="text-xs font-normal cursor-pointer">
                    Required field
                  </Label>
                </div>
              )}

              {(field.type === "single-choice" || field.type === "multiple-choice") && (
                <div className="space-y-2">
                  <Label className="text-xs">Options</Label>
                  <div className="space-y-2">
                    {(field.options || []).map((option) => (
                      <div key={option.id} className="flex gap-2">
                        <Input
                          value={option.label}
                          onChange={(e) =>
                            updateOption(field.id, option.id, { label: e.target.value, value: e.target.value })
                          }
                          placeholder="Option label"
                          className="h-8"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => deleteOption(field.id, option.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-8 bg-transparent"
                      onClick={() => addOption(field.id)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Option
                    </Button>
                  </div>
                </div>
              )}
          </CardContent>
        )}
      </Card>
    </div>
  )
}
