import { useState } from "react";
import {
  Settings,
  User,
  Palette,
  Moon,
  Sun,
  LogOut,
  Bell,
  Shield,
  Key,
} from "lucide-react";
import { UserAvatar } from "./UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Badge } from "./ui/badge";

interface UserProfileDropdownProps {
  onThemeToggle: () => void;
  isDark: boolean;
  onOpenSettings?: () => void;
  apiConfigured?: boolean;
  user?: any;
  onSignOut?: () => void;
}

export function UserProfileDropdown({
  onThemeToggle,
  isDark,
  onOpenSettings,
  apiConfigured,
  user,
  onSignOut,
}: UserProfileDropdownProps) {
  const userName = user?.user_metadata?.name || user?.email || "User";
  const userEmail = user?.email || "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="h-auto p-1 rounded-full hover:bg-accent transition-colors cursor-pointer">
        <UserAvatar size={36} name={userName} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 p-2">
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3">
            <UserAvatar size={40} name={userName} />
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">
                {userName}
              </p>
              <p className="text-xs leading-none text-muted-foreground">
                {userEmail}
              </p>
              <Badge
                variant="secondary"
                className="w-fit text-xs"
              >
                Pro User
              </Badge>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem className="cursor-pointer">
          <User className="mr-2 h-4 w-4" />
          <span>Profile</span>
        </DropdownMenuItem>

        <DropdownMenuItem 
          className="cursor-pointer"
          onClick={onOpenSettings}
        >
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>

        <DropdownMenuItem 
          className="cursor-pointer"
          onClick={onOpenSettings}
        >
          <Key className="mr-2 h-4 w-4" />
          <span>API Configuration</span>
          {!apiConfigured && (
            <Badge variant="destructive" className="ml-auto text-xs">
              Required
            </Badge>
          )}
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer">
          <Bell className="mr-2 h-4 w-4" />
          <span>Notifications</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer">
          <Shield className="mr-2 h-4 w-4" />
          <span>Privacy & Security</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="cursor-pointer"
          onClick={onThemeToggle}
        >
          {isDark ? (
            <Sun className="mr-2 h-4 w-4" />
          ) : (
            <Moon className="mr-2 h-4 w-4" />
          )}
          <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer">
          <Palette className="mr-2 h-4 w-4" />
          <span>Appearance</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem 
          className="cursor-pointer text-destructive focus:text-destructive"
          onClick={onSignOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}