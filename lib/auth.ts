// Authentication utilities using local storage

export interface User {
  id: string
  email: string
  name: string
}

export interface Flow {
  id: string
  name: string
  userId: string
  nodes: any[]
  edges: any[]
  viewport?: { x: number; y: number; zoom: number } // Added viewport state
  createdAt: string
  updatedAt: string
}

const USERS_KEY = "canvasflow_users"
const CURRENT_USER_KEY = "canvasflow_current_user"
const FLOWS_KEY = "canvasflow_flows"

// User Authentication
export function signUp(
  email: string,
  password: string,
  name: string,
): { success: boolean; error?: string; user?: User } {
  const users = getUsers()

  // Check if user already exists
  if (users.find((u) => u.email === email)) {
    return { success: false, error: "User already exists" }
  }

  const newUser: User = {
    id: crypto.randomUUID(),
    email,
    name,
  }

  // Store user (in production, password would be hashed)
  users.push({ ...newUser, password })
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

  // Auto sign in
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser))

  return { success: true, user: newUser }
}

export function signIn(email: string, password: string): { success: boolean; error?: string; user?: User } {
  const users = getUsers()
  const user = users.find((u) => u.email === email && u.password === password)

  if (!user) {
    return { success: false, error: "Invalid email or password" }
  }

  const currentUser: User = {
    id: user.id,
    email: user.email,
    name: user.name,
  }

  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser))

  return { success: true, user: currentUser }
}

export function signOut(): void {
  localStorage.removeItem(CURRENT_USER_KEY)
}

export function getCurrentUser(): User | null {
  const userJson = localStorage.getItem(CURRENT_USER_KEY)
  return userJson ? JSON.parse(userJson) : null
}

// Helper function to get all users
function getUsers(): any[] {
  const usersJson = localStorage.getItem(USERS_KEY)
  return usersJson ? JSON.parse(usersJson) : []
}

// Flow Management
export function getUserFlows(userId: string): Flow[] {
  const flowsJson = localStorage.getItem(FLOWS_KEY)
  const allFlows: Flow[] = flowsJson ? JSON.parse(flowsJson) : []
  return allFlows.filter((f) => f.userId === userId)
}

export function createFlow(userId: string, name: string): Flow {
  const flowsJson = localStorage.getItem(FLOWS_KEY)
  const allFlows: Flow[] = flowsJson ? JSON.parse(flowsJson) : []

  const newFlow: Flow = {
    id: crypto.randomUUID(),
    name,
    userId,
    nodes: [
      {
        id: "start-node",
        type: "input",
        position: { x: 250, y: 50 },
        data: { label: "Start" },
      },
      {
        id: "end-node",
        type: "output",
        position: { x: 250, y: 400 },
        data: { label: "End" },
      },
    ],
    edges: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  allFlows.push(newFlow)
  localStorage.setItem(FLOWS_KEY, JSON.stringify(allFlows))

  return newFlow
}

export function updateFlow(flowId: string, nodes: any[], edges: any[]): void {
  const flowsJson = localStorage.getItem(FLOWS_KEY)
  const allFlows: Flow[] = flowsJson ? JSON.parse(flowsJson) : []

  const flowIndex = allFlows.findIndex((f) => f.id === flowId)
  if (flowIndex !== -1) {
    allFlows[flowIndex] = {
      ...allFlows[flowIndex],
      nodes,
      edges,
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem(FLOWS_KEY, JSON.stringify(allFlows))
  }
}

export function updateFlowViewport(flowId: string, viewport: { x: number; y: number; zoom: number }): void {
  const flowsJson = localStorage.getItem(FLOWS_KEY)
  const allFlows: Flow[] = flowsJson ? JSON.parse(flowsJson) : []

  const flowIndex = allFlows.findIndex((f) => f.id === flowId)
  if (flowIndex !== -1) {
    allFlows[flowIndex] = {
      ...allFlows[flowIndex],
      viewport,
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem(FLOWS_KEY, JSON.stringify(allFlows))
  }
}

export function updateFlowName(flowId: string, name: string): void {
  const flowsJson = localStorage.getItem(FLOWS_KEY)
  const allFlows: Flow[] = flowsJson ? JSON.parse(flowsJson) : []

  const flowIndex = allFlows.findIndex((f) => f.id === flowId)
  if (flowIndex !== -1) {
    allFlows[flowIndex] = {
      ...allFlows[flowIndex],
      name,
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem(FLOWS_KEY, JSON.stringify(allFlows))
  }
}

export function deleteFlow(flowId: string): void {
  const flowsJson = localStorage.getItem(FLOWS_KEY)
  const allFlows: Flow[] = flowsJson ? JSON.parse(flowsJson) : []

  const filteredFlows = allFlows.filter((f) => f.id !== flowId)
  localStorage.setItem(FLOWS_KEY, JSON.stringify(filteredFlows))
}

export function getFlow(flowId: string): Flow | null {
  const flowsJson = localStorage.getItem(FLOWS_KEY)
  const allFlows: Flow[] = flowsJson ? JSON.parse(flowsJson) : []
  return allFlows.find((f) => f.id === flowId) || null
}
