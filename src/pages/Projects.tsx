import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, MoreVertical, Edit, Trash2, X, UserPlus, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { useNotifications } from "@/contexts/NotificationContext";
import { useProjects, type Project } from "@/hooks/useProjects";

type TeamMember = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
};

type FilterType = "all" | "active" | "completed" | "overdue";

export default function Projects() {
  const { addNotification } = useNotifications();
  const { projects, loading, createProject, updateProject, deleteProject } = useProjects();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "Planning",
    due_date: "",
    progress: 0,
    members: [] as TeamMember[],
  });
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-primary/10 text-primary";
      case "In Progress":
        return "bg-accent/10 text-accent";
      case "Review":
        return "bg-highlight/10 text-highlight";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const filterProjects = () => {
    const now = new Date();
    switch (activeFilter) {
      case "active":
        return projects.filter((p) => p.status === "In Progress" || p.status === "Planning");
      case "completed":
        return projects.filter((p) => p.status === "Completed");
      case "overdue":
        return projects.filter((p) => {
          const dueDate = new Date(p.due_date);
          return dueDate < now && p.status !== "Completed";
        });
      default:
        return projects;
    }
  };

  const handleOpenDialog = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setFormData({
        name: project.name,
        description: project.description,
        status: project.status,
        due_date: project.due_date,
        progress: project.progress,
        members: project.members,
      });
    } else {
      setEditingProject(null);
      setFormData({
        name: "",
        description: "",
        status: "Planning",
        due_date: "",
        progress: 0,
        members: [],
      });
    }
    setNewMemberName("");
    setNewMemberEmail("");
    setIsDialogOpen(true);
  };

  const handleAddMember = () => {
    if (!newMemberName.trim() || !newMemberEmail.trim()) {
      toast.error("Please enter both name and email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newMemberEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: newMemberName,
      email: newMemberEmail,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newMemberEmail}`,
    };

    setFormData({
      ...formData,
      members: [...formData.members, newMember],
    });
    setNewMemberName("");
    setNewMemberEmail("");
    toast.success("Team member added");
  };

  const handleRemoveMember = (memberId: string) => {
    setFormData({
      ...formData,
      members: formData.members.filter((m) => m.id !== memberId),
    });
    toast.success("Team member removed");
  };

  const handleSaveProject = async () => {
    if (!formData.name || !formData.description || !formData.due_date) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (editingProject) {
      const success = await updateProject(editingProject.id, {
        name: formData.name,
        description: formData.description,
        status: formData.status,
        due_date: formData.due_date,
        members: formData.members,
        progress: formData.progress,
        tasks_completed: editingProject.tasks_completed,
        tasks_total: editingProject.tasks_total,
      });

      if (success) {
        addNotification({
          type: "project",
          title: "Project Updated",
          message: `"${formData.name}" has been updated successfully`,
        });
      }
    } else {
      const newProject = await createProject({
        name: formData.name,
        description: formData.description,
        status: formData.status,
        due_date: formData.due_date,
        members: formData.members,
        progress: formData.progress,
        tasks_completed: 0,
        tasks_total: 0,
      });

      if (newProject) {
        addNotification({
          type: "project",
          title: "New Project Created",
          message: `"${formData.name}" has been created successfully`,
        });
      }
    }

    setIsDialogOpen(false);
    setEditingProject(null);
  };

  const handleDeleteProject = async (id: string) => {
    const project = projects.find((p) => p.id === id);
    const success = await deleteProject(id);
    
    if (success && project) {
      addNotification({
        type: "project",
        title: "Project Deleted",
        message: `"${project.name}" has been deleted`,
      });
    }
  };

  const filteredProjects = filterProjects();

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">Projects</h1>
          <p className="text-muted-foreground">Manage and track all your projects in one place</p>
        </div>
        <Button className="rounded-2xl" onClick={() => handleOpenDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Button
          variant={activeFilter === "all" ? "outline" : "ghost"}
          className="rounded-2xl"
          size="sm"
          onClick={() => setActiveFilter("all")}
        >
          All Projects
        </Button>
        <Button
          variant={activeFilter === "active" ? "outline" : "ghost"}
          className="rounded-2xl"
          size="sm"
          onClick={() => setActiveFilter("active")}
        >
          Active
        </Button>
        <Button
          variant={activeFilter === "completed" ? "outline" : "ghost"}
          className="rounded-2xl"
          size="sm"
          onClick={() => setActiveFilter("completed")}
        >
          Completed
        </Button>
        <Button
          variant={activeFilter === "overdue" ? "outline" : "ghost"}
          className="rounded-2xl"
          size="sm"
          onClick={() => setActiveFilter("overdue")}
        >
          Overdue
        </Button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {/* Empty State */}
      {!loading && projects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No projects yet. Create your first project to get started!</p>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            Create Project
          </Button>
        </div>
      )}

      {/* Projects Grid */}
      {!loading && projects.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
          <Card key={project.id} className="rounded-2xl border-border/40 hover-lift cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <Badge className={`${getStatusColor(project.status)} rounded-full`}>
                  {project.status}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => handleOpenDialog(project)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDeleteProject(project.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">
                {project.name}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {project.description}
              </p>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-border/40">
              <div className="flex -space-x-2">
                  {project.members.slice(0, 3).map((member) => (
                    <Avatar key={member.id} className="h-8 w-8 border-2 border-background" title={member.name}>
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback>{member.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                    </Avatar>
                  ))}
                  {project.members.length > 3 && (
                    <div className="h-8 w-8 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs font-medium">
                      +{project.members.length - 3}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{project.due_date}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Project Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[525px] rounded-2xl max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>{editingProject ? "Edit Project" : "Create New Project"}</DialogTitle>
            <DialogDescription>
              {editingProject ? "Update project details below." : "Add a new project to your workspace."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 overflow-y-auto flex-1 min-h-0 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            <div className="grid gap-2">
              <Label htmlFor="name">Project Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Website Redesign"
                className="rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Complete overhaul of company website..."
                className="rounded-xl"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Planning">Planning</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Review">Review</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="due_date">Due Date *</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="rounded-xl"
                />
              </div>
            </div>

            {/* Progress Slider */}
            <div className="grid gap-3 p-4 rounded-xl border border-border/40 bg-secondary/20">
              <div className="flex justify-between items-center">
                <Label htmlFor="progress" className="text-base font-semibold">Project Progress</Label>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                  formData.progress === 100 ? 'bg-green-100 text-green-800' :
                  formData.progress >= 75 ? 'bg-blue-100 text-blue-800' :
                  formData.progress >= 50 ? 'bg-yellow-100 text-yellow-800' :
                  formData.progress >= 25 ? 'bg-orange-100 text-orange-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {formData.progress}%
                </span>
              </div>
              <div className="px-2">
                <Slider
                  id="progress"
                  min={0}
                  max={100}
                  step={1}
                  value={[formData.progress]}
                  onValueChange={(value) => {
                    const newProgress = value[0];
                    const wasCompleted = formData.progress === 100;
                    const nowCompleted = newProgress === 100;

                    setFormData({
                      ...formData,
                      progress: newProgress,
                      status: nowCompleted ? "Completed" : formData.status
                    });

                    // Show toast when project becomes completed
                    if (!wasCompleted && nowCompleted) {
                      toast.success("🎉 Project marked as completed!");
                    }
                  }}
                  className="w-full h-3"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span className="font-medium">0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span className="font-medium">100%</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-primary"></div>
                <span>Drag the slider to set the current progress of your project</span>
              </div>
              {formData.progress === 100 && (
                <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 p-2 rounded-lg">
                  <CheckSquare className="h-4 w-4" />
                  <span>Congratulations! Project is complete!</span>
                </div>
              )}
            </div>

            {/* Team Members Section */}
            <div className="grid gap-3">
              <Label>Team Members</Label>
              <div className="space-y-3">
                {/* Add Member Form */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Name"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    className="rounded-xl flex-1"
                  />
                  <Input
                    placeholder="Email"
                    type="email"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    className="rounded-xl flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleAddMember}
                    className="rounded-xl shrink-0"
                  >
                    <UserPlus className="h-4 w-4" />
                  </Button>
                </div>

                {/* Members List */}
                {formData.members.length > 0 ? (
                  <div className="border border-border rounded-xl p-3 space-y-2 max-h-40 overflow-y-auto">
                    {formData.members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-lg transition-colors">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={member.avatar} />
                            <AvatarFallback>{member.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{member.name}</p>
                            <p className="text-xs text-muted-foreground">{member.email}</p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveMember(member.id)}
                          className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-xl">
                    No team members added yet
                  </p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="flex-shrink-0 border-t pt-4">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-2xl">
              Cancel
            </Button>
            <Button onClick={handleSaveProject} className="rounded-2xl">
              {editingProject ? "Update Project" : "Create Project"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
