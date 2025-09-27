import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShaderAvatar } from './ShaderAvatar';

interface IntroScreenProps {
  onComplete: () => void;
  isDark: boolean;
}

export function IntroScreen({ onComplete, isDark }: IntroScreenProps) {
  const [stage, setStage] = useState<'avatar' | 'name' | 'subtitle' | 'complete'>('avatar');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Shorter timings to reduce potential for timeout issues
    const timer1 = setTimeout(() => setStage('name'), 800);
    const timer2 = setTimeout(() => setStage('subtitle'), 1400);
    const timer3 = setTimeout(() => setStage('complete'), 2000);
    const timer4 = setTimeout(() => onComplete(), 2800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [onComplete]);

  if (!mounted) {
    return (
      <div className={`${isDark ? 'dark' : ''} h-screen w-screen flex items-center justify-center bg-background`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={`${isDark ? 'dark' : ''} h-screen w-screen flex items-center justify-center bg-background overflow-hidden`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.1 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center justify-center space-y-8"
      >
        {/* Avatar */}
        <motion.div
          initial={{ scale: 0, rotateY: 180 }}
          animate={{ scale: 1, rotateY: 0 }}
          transition={{ 
            duration: 1.2, 
            ease: "easeOut",
            type: "spring",
            stiffness: 100 
          }}
        >
          <div className="relative">
            <ShaderAvatar 
              size={120} 
              hasActiveReminders={false}
              hasUpcomingReminders={false}
              disableCenterDimming={true}
              className="drop-shadow-2xl"
            />
            
            {/* Glowing ring effect */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.2, opacity: [0, 0.3, 0] }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute inset-0 rounded-full border-2 border-primary/30"
            />
          </div>
        </motion.div>

        {/* Name */}
        <AnimatePresence>
          {stage !== 'avatar' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="text-center space-y-2"
            >
              <motion.h1 
                className="text-6xl font-bold bg-gradient-to-r from-primary via-accent-foreground to-primary bg-clip-text text-transparent"
                initial={{ letterSpacing: '0.1em' }}
                animate={{ letterSpacing: '0.05em' }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                Kronos
              </motion.h1>
              
              {stage !== 'name' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="space-y-1"
                >
                  <p className="text-xl text-muted-foreground">
                    AI App Building Assistant
                  </p>
                  
                  {stage === 'complete' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.2 }}
                      className="flex items-center justify-center space-x-2 text-sm text-muted-foreground"
                    >
                      <div className="w-1 h-1 bg-primary rounded-full animate-pulse" />
                      <span>Initializing...</span>
                      <div className="w-1 h-1 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
                    </motion.div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Simplified particles effect */}
        {mounted && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => {
              const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
              const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
              
              return (
                <motion.div
                  key={i}
                  initial={{
                    opacity: 0,
                    x: (screenWidth / 4) + Math.random() * (screenWidth / 2),
                    y: (screenHeight / 4) + Math.random() * (screenHeight / 2),
                  }}
                  animate={{
                    opacity: [0, 0.4, 0],
                    scale: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2 + Math.random(),
                    repeat: Infinity,
                    delay: Math.random() * 1.5,
                    ease: "easeInOut",
                  }}
                  className="absolute w-1 h-1 bg-primary/30 rounded-full"
                />
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}