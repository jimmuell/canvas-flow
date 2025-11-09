"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import type { FormField } from "@/lib/types"

interface FormRendererProps {
  fields: FormField[]
  values: Record<string, string | string[]>
  onChange: (fieldId: string, value: string | string[]) => void
  errors: Record<string, string>
}

export function FormRenderer({ fields, values, onChange, errors }: FormRendererProps) {
  if (fields.length === 0) {
    return <div className="text-center text-muted-foreground py-8">No form fields configured for this step</div>
  }

  return (
    <div className="space-y-6 w-full max-w-2xl">
      {fields.map((field) => (
        <div key={field.id} className="space-y-2">
          {field.type !== "text-display" && (
            <Label htmlFor={field.id}>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
          )}

          {field.type === "text-display" && (
            <div
              className="rounded-lg border p-4 prose prose-sm max-w-none"
              style={{
                backgroundColor: field.canvasBackgroundColor || "transparent",
              }}
              dangerouslySetInnerHTML={{ __html: field.htmlContent || field.placeholder || "" }}
            />
          )}

          {/* Text Input */}
          {field.type === "text" && (
            <Input
              id={field.id}
              type="text"
              placeholder={field.placeholder}
              value={(values[field.id] as string) || ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className={errors[field.id] ? "border-destructive" : ""}
            />
          )}

          {/* Email Input */}
          {field.type === "email" && (
            <Input
              id={field.id}
              type="email"
              placeholder={field.placeholder}
              value={(values[field.id] as string) || ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className={errors[field.id] ? "border-destructive" : ""}
            />
          )}

          {/* Number Input */}
          {field.type === "number" && (
            <Input
              id={field.id}
              type="number"
              placeholder={field.placeholder}
              value={(values[field.id] as string) || ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className={errors[field.id] ? "border-destructive" : ""}
            />
          )}

          {/* Date Input */}
          {field.type === "date" && (
            <Input
              id={field.id}
              type="date"
              value={(values[field.id] as string) || ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className={errors[field.id] ? "border-destructive" : ""}
            />
          )}

          {/* Textarea */}
          {field.type === "textarea" && (
            <Textarea
              id={field.id}
              placeholder={field.placeholder}
              value={(values[field.id] as string) || ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className={errors[field.id] ? "border-destructive" : ""}
              rows={4}
            />
          )}

          {/* Single Choice (Radio) */}
          {field.type === "single-choice" && field.options && (
            <RadioGroup
              value={(values[field.id] as string) || ""}
              onValueChange={(value) => onChange(field.id, value)}
              className={errors[field.id] ? "border border-destructive rounded-md p-2" : ""}
            >
              {field.options.map((option) => (
                <div key={option.id} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={`${field.id}-${option.id}`} />
                  <Label htmlFor={`${field.id}-${option.id}`} className="font-normal cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {/* Multiple Choice (Checkboxes) */}
          {field.type === "multiple-choice" && field.options && (
            <div className={`space-y-2 ${errors[field.id] ? "border border-destructive rounded-md p-2" : ""}`}>
              {field.options.map((option) => (
                <div key={option.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${field.id}-${option.id}`}
                    checked={((values[field.id] as string[]) || []).includes(option.value)}
                    onCheckedChange={(checked) => {
                      const currentValues = (values[field.id] as string[]) || []
                      const newValues = checked
                        ? [...currentValues, option.value]
                        : currentValues.filter((v) => v !== option.value)
                      onChange(field.id, newValues)
                    }}
                  />
                  <Label htmlFor={`${field.id}-${option.id}`} className="font-normal cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </div>
          )}

          {errors[field.id] && <p className="text-sm text-destructive">{errors[field.id]}</p>}
        </div>
      ))}
    </div>
  )
}
