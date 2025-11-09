import { useState, useEffect, useMemo } from "react"

function deepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true
  if (obj1 == null || obj2 == null) return false
  if (typeof obj1 !== "object" || typeof obj2 !== "object") return false

  const keys1 = Object.keys(obj1)
  const keys2 = Object.keys(obj2)

  if (keys1.length !== keys2.length) return false

  for (const key of keys1) {
    if (!keys2.includes(key)) return false
    if (!deepEqual(obj1[key], obj2[key])) return false
  }

  return true
}

export function useFormDirty<T>(initialValue: T, currentValue: T) {
  const [savedValue, setSavedValue] = useState<T>(initialValue)

  useEffect(() => {
    setSavedValue(initialValue)
  }, [initialValue])

  const isDirty = useMemo(() => {
    return !deepEqual(savedValue, currentValue)
  }, [savedValue, currentValue])

  const changedFields = useMemo(() => {
    if (!isDirty) return new Set<string>()

    const changes = new Set<string>()
    const compareObjects = (saved: any, current: any, path: string = "") => {
      if (typeof saved !== "object" || saved === null || typeof current !== "object" || current === null) {
        if (saved !== current) changes.add(path)
        return
      }

      const keys = new Set([...Object.keys(saved || {}), ...Object.keys(current || {})])
      keys.forEach((key) => {
        const newPath = path ? `${path}.${key}` : key
        compareObjects(saved?.[key], current?.[key], newPath)
      })
    }

    compareObjects(savedValue, currentValue)
    return changes
  }, [savedValue, currentValue, isDirty])

  const markAsSaved = () => setSavedValue(currentValue)
  const reset = () => setSavedValue(initialValue)

  return {
    isDirty,
    changedFields,
    markAsSaved,
    reset,
    changeCount: changedFields.size,
  }
}
