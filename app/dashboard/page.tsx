"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { getCurrentUser, getUserFlows, createFlow, deleteFlow, signOut, type Flow, type User } from "@/lib/auth"
import { Plus, LogOut, Trash2, FileText, MoreVertical, Edit, Eye } from "lucide-react"

export default function DashboardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<User | null>(null)
  const [flows, setFlows] = useState<Flow[]>([])
  const [selectedFlows, setSelectedFlows] = useState<string[]>([])
  const [deleteFlowId, setDeleteFlowId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/auth")
      return
    }
    setUser(currentUser)
    loadFlows(currentUser.id)
    setLoading(false)
  }, [router])

  const loadFlows = (userId: string) => {
    const userFlows = getUserFlows(userId)
    setFlows(userFlows)
  }

  const handleCreateFlow = () => {
    if (!user) return

    const newFlow = createFlow(user.id, "Untitled")
    toast({
      title: "Flow created",
      description: "New flow has been created successfully.",
    })
    // Navigate immediately without updating flows state
    router.push(`/canvas/${newFlow.id}`)
  }

  const handleDeleteFlow = (flowId: string) => {
    deleteFlow(flowId)
    setFlows(flows.filter((f) => f.id !== flowId))
    setDeleteFlowId(null)
    setSelectedFlows(selectedFlows.filter((id) => id !== flowId))
    toast({
      title: "Flow deleted",
      description: "The flow has been deleted successfully.",
      variant: "destructive",
    })
  }

  const handleBulkDelete = () => {
    selectedFlows.forEach((flowId) => {
      deleteFlow(flowId)
    })
    setFlows(flows.filter((f) => !selectedFlows.includes(f.id)))
    setSelectedFlows([])
    toast({
      title: "Flows deleted",
      description: `${selectedFlows.length} flow(s) have been deleted successfully.`,
      variant: "destructive",
    })
  }

  const handleSignOut = () => {
    signOut()
    router.push("/auth")
  }

  const handleOpenFlow = (flowId: string) => {
    router.push(`/canvas/${flowId}`)
  }

  const toggleFlowSelection = (flowId: string) => {
    if (selectedFlows.includes(flowId)) {
      setSelectedFlows(selectedFlows.filter((id) => id !== flowId))
    } else {
      setSelectedFlows([...selectedFlows, flowId])
    }
  }

  const toggleAllFlows = () => {
    if (selectedFlows.length === flows.length) {
      setSelectedFlows([])
    } else {
      setSelectedFlows(flows.map((f) => f.id))
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <h1 className="text-xl font-semibold">CanvasFlow</h1>
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground">Welcome, {user?.name}</p>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-12">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold">My Flows</h2>
              <p className="mt-1 text-muted-foreground">Create and manage your canvas flows</p>
            </div>

            <div className="flex items-center gap-2">
              {selectedFlows.length > 0 && (
                <Button variant="destructive" onClick={handleBulkDelete}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete ({selectedFlows.length})
                </Button>
              )}
              <Button onClick={handleCreateFlow}>
                <Plus className="mr-2 h-4 w-4" />
                New Flow
              </Button>
            </div>
          </div>

          <AlertDialog open={deleteFlowId !== null} onOpenChange={(open) => !open && setDeleteFlowId(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your flow and all its data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => deleteFlowId && handleDeleteFlow(deleteFlowId)}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {flows.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileText className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No flows yet</h3>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                  Create your first flow to start building visual diagrams
                </p>
                <Button className="mt-6" onClick={handleCreateFlow}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Flow
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedFlows.length === flows.length}
                        onCheckedChange={toggleAllFlows}
                        aria-label="Select all"
                      />
                    </TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Nodes</TableHead>
                    <TableHead>Edges</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {flows.map((flow) => (
                    <TableRow key={flow.id} className="cursor-pointer" onClick={() => handleOpenFlow(flow.id)}>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedFlows.includes(flow.id)}
                          onCheckedChange={() => toggleFlowSelection(flow.id)}
                          aria-label={`Select ${flow.name}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{flow.name}</TableCell>
                      <TableCell>{flow.nodes.length}</TableCell>
                      <TableCell>{flow.edges.length}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(flow.updatedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation()
                                handleOpenFlow(flow.id)
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Flow
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation()
                              }}
                              disabled
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Preview
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation()
                                setDeleteFlowId(flow.id)
                              }}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>

        <div>
          <div className="mb-6">
            <h2 className="text-3xl font-bold">My SubFlows</h2>
            <p className="mt-1 text-muted-foreground">Reusable flow components</p>
          </div>

          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="h-10 w-10 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No subflows yet</h3>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                SubFlows allow you to create reusable components
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
