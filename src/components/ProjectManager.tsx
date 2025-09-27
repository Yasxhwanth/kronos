import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { 
  Save, 
  Plus, 
  FolderOpen, 
  Calendar, 
  MessageSquare, 
  Trash2, 
  Loader2,
  Search
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Project {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

interface ProjectManagerProps {
  currentMessages: any[];
  currentCodeFiles: any;
  currentCode: string;
  accessToken: string;
  onNewProject: () => void;
  onLoadProject: (project: any) => void;
}

export function ProjectManager({ 
  currentMessages, 
  currentCodeFiles, 
  currentCode, 
  accessToken,
  onNewProject,
  onLoadProject 
}: ProjectManagerProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [projectsDialogOpen, setProjectsDialogOpen] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = projects.filter(project =>
    project.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const fetchProjects = async () => {
    if (!accessToken) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-372ce56c/projects`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch projects');
      }

      const data = await response.json();
      setProjects(data.projects || []);
    } catch (error: any) {
      console.error('Error fetching projects:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectsDialogOpen) {
      fetchProjects();
    }
  }, [projectsDialogOpen, accessToken]);

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim()) return;

    setSaving(true);
    setError('');

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-372ce56c/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          title: projectTitle,
          messages: currentMessages,
          codeFiles: currentCodeFiles,
          code: currentCode
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save project');
      }

      const data = await response.json();
      setProjectTitle('');
      setSaveDialogOpen(false);
      
      // Refresh projects list if it's open
      if (projectsDialogOpen) {
        fetchProjects();
      }
    } catch (error: any) {
      console.error('Error saving project:', error);
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLoadProject = async (projectIdToLoad: string) => {
    setLoading(true);
    setError('');

    try {
      console.log('Loading project with ID:', projectIdToLoad);
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-372ce56c/projects/${projectIdToLoad}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      console.log('Load project response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Load project error response:', errorData);
        throw new Error(errorData.error || 'Failed to load project');
      }

      const data = await response.json();
      console.log('Loaded project data:', data);
      
      if (!data.project) {
        throw new Error('Project data not found in response');
      }
      
      onLoadProject(data.project);
      setProjectsDialogOpen(false);
    } catch (error: any) {
      console.error('Error loading project:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectIdToDelete: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-372ce56c/projects/${projectIdToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete project');
      }

      fetchProjects(); // Refresh the list
    } catch (error: any) {
      console.error('Error deleting project:', error);
      setError(error.message);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canSave = currentMessages.length > 1; // More than just the initial bot message

  return (
    <div className="flex items-center gap-2">
      {/* New Project Button */}
      <Button
        onClick={onNewProject}
        variant="outline"
        size="sm"
        className="flex items-center gap-2"
      >
        <Plus className="w-4 h-4" />
        New Project
      </Button>

      {/* Save Project Button */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogTrigger asChild>
          <Button
            disabled={!canSave}
            size="sm"
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Project
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Save Project</DialogTitle>
            <DialogDescription>
              Save your current chat conversation and generated code to the cloud.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSaveProject} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Project Title</Label>
              <Input
                id="title"
                placeholder="Enter project title..."
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                required
                disabled={saving}
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                <span>{currentMessages.length} messages</span>
                {(currentCodeFiles || currentCode) && (
                  <span>• with code</span>
                )}
              </span>
            </div>

            <Button type="submit" className="w-full" disabled={saving || !projectTitle.trim()}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Project
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Load Projects Button */}
      <Dialog open={projectsDialogOpen} onOpenChange={setProjectsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4" />
            My Projects
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>My Projects</DialogTitle>
            <DialogDescription>
              Load a previous project to continue working on it.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Projects List */}
            <div className="max-h-96 overflow-y-auto space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="ml-2">Loading projects...</span>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {searchQuery ? 'No projects match your search.' : 'No projects saved yet.'}
                </div>
              ) : (
                filteredProjects.map((project) => (
                  <Card key={project.id} className="hover:bg-accent/50 transition-colors">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1 flex-1">
                          <CardTitle className="text-base">{project.title}</CardTitle>
                          <CardDescription className="text-xs">
                            <span className="inline-flex items-center gap-1 mr-4">
                              <Calendar className="w-3 h-3" />
                              {formatDate(project.createdAt)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {project.messageCount} messages
                            </span>
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            onClick={() => handleLoadProject(project.id)}
                            size="sm"
                            variant="outline"
                            disabled={loading}
                          >
                            Load
                          </Button>
                          <Button
                            onClick={() => handleDeleteProject(project.id)}
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}