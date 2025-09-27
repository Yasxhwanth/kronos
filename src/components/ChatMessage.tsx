import { motion } from 'motion/react';
import { ShaderAvatar } from './ShaderAvatar';
import { UserAvatar } from './UserAvatar';

interface ChatMessageProps {
  message: string;
  isBot: boolean;
  timestamp: Date;
}

export function ChatMessage({ message, isBot, timestamp }: ChatMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-3 p-4 ${isBot ? 'bg-accent/50' : ''}`}
    >
      <div className="flex-shrink-0">
        {isBot ? (
          <ShaderAvatar 
            size={32} 
            hasActiveReminders={false}
            hasUpcomingReminders={false}
            disableCenterDimming={true}
          />
        ) : (
          <UserAvatar size={32} name="Alex Chen" />
        )}
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm text-foreground">
            {isBot ? 'Kronos' : 'You'}
          </span>
          <span className="text-xs text-muted-foreground">
            {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        <div className="text-sm leading-relaxed text-foreground">
          {message}
        </div>
      </div>
    </motion.div>
  );
}