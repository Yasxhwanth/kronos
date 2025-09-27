import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize Supabase client with service role key
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Health check endpoint
app.get("/make-server-372ce56c/health", (c) => {
  return c.json({ status: "ok" });
});

// User signup endpoint
app.post("/make-server-372ce56c/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: "Email, password, and name are required" }, 400);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      message: "User created successfully", 
      user: { 
        id: data.user.id, 
        email: data.user.email, 
        name: data.user.user_metadata.name 
      } 
    });
  } catch (error) {
    console.log(`Signup error: ${error}`);
    return c.json({ error: "Internal server error during signup" }, 500);
  }
});

// Save project endpoint (requires authentication)
app.post("/make-server-372ce56c/projects", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Authorization token required" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.log(`Authorization error while saving project: ${authError?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { title, messages, codeFiles, code } = await c.req.json();
    
    if (!title) {
      return c.json({ error: "Project title is required" }, 400);
    }

    const projectId = crypto.randomUUID();
    const projectData = {
      id: projectId,
      title,
      messages: messages || [],
      codeFiles: codeFiles || null,
      code: code || null,
      userId: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`project:${user.id}:${projectId}`, projectData);
    
    // Also maintain a list of project IDs for the user
    const userProjectsKey = `user_projects:${user.id}`;
    const existingProjects = await kv.get(userProjectsKey) || [];
    const updatedProjects = [projectId, ...existingProjects.filter(id => id !== projectId)];
    await kv.set(userProjectsKey, updatedProjects);

    return c.json({ 
      message: "Project saved successfully", 
      projectId,
      project: projectData
    });
  } catch (error) {
    console.log(`Error saving project: ${error}`);
    return c.json({ error: "Internal server error while saving project" }, 500);
  }
});

// Get user projects endpoint (requires authentication)
app.get("/make-server-372ce56c/projects", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Authorization token required" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.log(`Authorization error while fetching projects: ${authError?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    const userProjectsKey = `user_projects:${user.id}`;
    const projectIds = await kv.get(userProjectsKey) || [];
    
    const projects = [];
    for (const projectId of projectIds) {
      const project = await kv.get(`project:${user.id}:${projectId}`);
      if (project) {
        // Return only metadata for list view
        projects.push({
          id: project.id,
          title: project.title,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
          messageCount: project.messages?.length || 0
        });
      }
    }

    return c.json({ projects });
  } catch (error) {
    console.log(`Error fetching projects: ${error}`);
    return c.json({ error: "Internal server error while fetching projects" }, 500);
  }
});

// Get specific project endpoint (requires authentication)
app.get("/make-server-372ce56c/projects/:projectId", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Authorization token required" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.log(`Authorization error while fetching project: ${authError?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    const projectId = c.req.param('projectId');
    console.log(`Loading project ${projectId} for user ${user.id}`);
    
    const project = await kv.get(`project:${user.id}:${projectId}`);
    
    if (!project) {
      console.log(`Project not found: project:${user.id}:${projectId}`);
      return c.json({ error: "Project not found" }, 404);
    }

    console.log(`Project loaded successfully. Messages count: ${project.messages?.length || 0}`);
    console.log(`Project has code: ${!!project.code}, codeFiles: ${!!project.codeFiles}`);

    return c.json({ project });
  } catch (error) {
    console.log(`Error fetching project: ${error}`);
    return c.json({ error: "Internal server error while fetching project" }, 500);
  }
});

// Update project endpoint (requires authentication)
app.put("/make-server-372ce56c/projects/:projectId", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Authorization token required" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.log(`Authorization error while updating project: ${authError?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    const projectId = c.req.param('projectId');
    const existingProject = await kv.get(`project:${user.id}:${projectId}`);
    
    if (!existingProject) {
      return c.json({ error: "Project not found" }, 404);
    }

    const { title, messages, codeFiles, code } = await c.req.json();
    
    const updatedProject = {
      ...existingProject,
      title: title || existingProject.title,
      messages: messages !== undefined ? messages : existingProject.messages,
      codeFiles: codeFiles !== undefined ? codeFiles : existingProject.codeFiles,
      code: code !== undefined ? code : existingProject.code,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`project:${user.id}:${projectId}`, updatedProject);

    return c.json({ 
      message: "Project updated successfully", 
      project: updatedProject
    });
  } catch (error) {
    console.log(`Error updating project: ${error}`);
    return c.json({ error: "Internal server error while updating project" }, 500);
  }
});

// Delete project endpoint (requires authentication)
app.delete("/make-server-372ce56c/projects/:projectId", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Authorization token required" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.log(`Authorization error while deleting project: ${authError?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    const projectId = c.req.param('projectId');
    const existingProject = await kv.get(`project:${user.id}:${projectId}`);
    
    if (!existingProject) {
      return c.json({ error: "Project not found" }, 404);
    }

    // Remove project data
    await kv.del(`project:${user.id}:${projectId}`);
    
    // Remove from user projects list
    const userProjectsKey = `user_projects:${user.id}`;
    const existingProjects = await kv.get(userProjectsKey) || [];
    const updatedProjects = existingProjects.filter(id => id !== projectId);
    await kv.set(userProjectsKey, updatedProjects);

    return c.json({ message: "Project deleted successfully" });
  } catch (error) {
    console.log(`Error deleting project: ${error}`);
    return c.json({ error: "Internal server error while deleting project" }, 500);
  }
});

Deno.serve(app.fetch);