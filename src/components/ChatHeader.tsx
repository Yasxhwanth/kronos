import { Zap } from 'lucide-react';
import { ShaderAvatar } from './ShaderAvatar';
import { UserProfileDropdown } from './UserProfileDropdown';
import { ProjectManager } from './ProjectManager';

interface ChatHeaderProps {
  onThemeToggle: () => void;
  isDark: boolean;
  onOpenSettings?: () => void;
  apiConfigured?: boolean;
  user?: any;
  accessToken?: string;
  currentMessages?: any[];
  currentCodeFiles?: any;
  currentCode?: string;
  onNewProject?: () => void;
  onLoadProject?: (project: any) => void;
  onSignOut?: () => void;
}

export function ChatHeader({ 
  onThemeToggle, 
  isDark, 
  onOpenSettings, 
  apiConfigured,
  user,
  accessToken,
  currentMessages = [],
  currentCodeFiles,
  currentCode = '',
  onNewProject,
  onLoadProject,
  onSignOut
}: ChatHeaderProps) {
  return (
    <div className="border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/95 p-4">
      <div className="flex items-center gap-3">
        <ShaderAvatar 
          size={40} 
          className="flex-shrink-0" 
          hasActiveReminders={false}
          hasUpcomingReminders={false}
          disableCenterDimming={true}
        />
        <div className="flex-1">
          <h1 className="font-semibold text-lg text-foreground">Kronos AI</h1>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Zap className="w-3 h-3" />
            <span>App Building Assistant</span>
          </div>
        </div>
        
        {/* Project Management - Show only when user is authenticated */}
        {user && accessToken && onNewProject && onLoadProject && (
          <ProjectManager
            currentMessages={currentMessages}
            currentCodeFiles={currentCodeFiles}
            currentCode={currentCode}
            accessToken={accessToken}
            onNewProject={onNewProject}
            onLoadProject={onLoadProject}
          />
        )}
        
        <div className="flex items-center gap-3">
          <div className="px-2 py-1 bg-accent rounded-full">
            <span className="text-xs font-medium text-accent-foreground">Online</span>
          </div>
          <UserProfileDropdown 
            onThemeToggle={onThemeToggle}
            isDark={isDark}
            onOpenSettings={onOpenSettings}
            apiConfigured={apiConfigured}
            user={user}
            onSignOut={onSignOut}
          />
        </div>
      </div>
    </div>
  );
}