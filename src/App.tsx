import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ChatHeader } from './components/ChatHeader';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { SuggestionChips } from './components/SuggestionChips';
import { ShaderAvatar } from './components/ShaderAvatar';
import { CodePanel } from './components/CodePanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { AuthDialog } from './components/AuthDialog';
import { ScrollArea } from './components/ui/scroll-area';
import { GeminiService, type GeminiMessage, type CodeFiles } from './services/geminiService';
import { getSupabaseClient } from './utils/supabase/client';

interface Message {
  id: string;
  content: string;
  isBot: boolean;
  timestamp: Date;
  code?: string;
  codeFiles?: CodeFiles;
}

// Configuration for Gemini API
const DEFAULT_API_KEY = 'AIzaSyDTXGDMrVke238x479PNXnJCY69sZxkhEo';

const suggestions = [
  "Build a todo app",
  "Create a dashboard",
  "E-commerce website",
  "Social media app",
  "Portfolio site",
  "Chat application"
];

// Memoize the initial message to prevent re-creation
const getInitialMessage = (): Message => ({
  id: '1',
  content: "Hello! I'm Kronos, your AI assistant for building applications. I can help you with:\n\n• Planning app architecture and features\n• Choosing the right technologies and frameworks\n• Writing code and solving technical challenges\n• UI/UX design recommendations\n• Best practices and optimization tips\n\nWhat kind of app are you looking to build today?",
  isBot: true,
  timestamp: new Date(),
});

export default function App() {
  // Authentication state
  const [user, setUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string>('');
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Chat state
  const initialMessage = useMemo(() => getInitialMessage(), []);
  const [messages, setMessages] = useState<Message[]>(() => [initialMessage]);
  const [isTyping, setIsTyping] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [showCodePanel, setShowCodePanel] = useState(false);
  const [currentCode, setCurrentCode] = useState('');
  const [currentCodeFiles, setCurrentCodeFiles] = useState<CodeFiles | undefined>();
  const [chatPanelSize, setChatPanelSize] = useState(100);
  const [geminiService, setGeminiService] = useState(() => new GeminiService(DEFAULT_API_KEY));
  const [conversationHistory, setConversationHistory] = useState<GeminiMessage[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const fullScreenScrollRef = useRef<HTMLDivElement>(null);

  // Initialize Supabase client
  const supabase = getSupabaseClient();

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error getting session:', error);
        } else if (session?.user) {
          setUser(session.user);
          setAccessToken(session.access_token);
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setIsLoadingAuth(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user);
          setAccessToken(session.access_token);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setAccessToken('');
          // Reset to fresh state
          setMessages([initialMessage]);
          setCurrentCode('');
          setCurrentCodeFiles(undefined);
          setConversationHistory([]);
          setCurrentProjectId(null);
          setShowCodePanel(false);
          setChatPanelSize(100);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  // Load theme preference from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
          setIsDark(savedTheme === 'dark');
        } else {
          // Default to user's system preference
          const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
          setIsDark(mediaQuery.matches);
        }
      } catch (error) {
        console.warn('Failed to load theme preference:', error);
        setIsDark(true); // Default to dark theme
      }
    }
  }, []);

  // Update theme and save to localStorage
  const toggleTheme = useCallback(() => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('theme', newTheme ? 'dark' : 'light');
      } catch (error) {
        console.warn('Failed to save theme preference:', error);
      }
    }
  }, [isDark]);

  // Authentication handlers
  const handleAuthSuccess = useCallback((authUser: any, token: string) => {
    setUser(authUser);
    setAccessToken(token);
    setAuthDialogOpen(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setAccessToken('');
      // Reset to fresh state
      setMessages([initialMessage]);
      setCurrentCode('');
      setCurrentCodeFiles(undefined);
      setConversationHistory([]);
      setCurrentProjectId(null);
      setShowCodePanel(false);
      setChatPanelSize(100);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }, [supabase, initialMessage]);

  const handleSignInClick = useCallback(() => {
    setAuthMode('signin');
    setAuthDialogOpen(true);
  }, []);

  const handleSignUpClick = useCallback(() => {
    setAuthMode('signup');
    setAuthDialogOpen(true);
  }, []);

  const handleGetStarted = useCallback(() => {
    if (!user) {
      setAuthMode('signup');
      setAuthDialogOpen(true);
    }
  }, [user]);

  // Project management handlers
  const handleNewProject = useCallback(() => {
    setMessages([initialMessage]);
    setCurrentCode('');
    setCurrentCodeFiles(undefined);
    setConversationHistory([]);
    setCurrentProjectId(null);
    setShowCodePanel(false);
    setChatPanelSize(100);
  }, [initialMessage]);

  const handleLoadProject = useCallback((project: any) => {
    console.log('App.tsx: handleLoadProject called with project:', project);
    console.log('Project messages:', project.messages);
    console.log('Project code:', project.code);
    console.log('Project codeFiles:', project.codeFiles);
    
    setMessages(project.messages || [initialMessage]);
    setCurrentCode(project.code || '');
    setCurrentCodeFiles(project.codeFiles);
    setCurrentProjectId(project.id);
    
    // Show code panel if there's code
    if (project.codeFiles || project.code) {
      console.log('Showing code panel because we have code/codeFiles');
      setShowCodePanel(true);
      setChatPanelSize(60);
    } else {
      console.log('No code found, keeping code panel closed');
    }
    
    // Reset conversation history - we could rebuild it from messages if needed
    setConversationHistory([]);
  }, [initialMessage]);

  const simulateBotResponse = useCallback((userMessage: string): { response: string; code?: string; codeFiles?: CodeFiles } => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('todo') || lowerMessage.includes('task')) {
      const codeFiles: CodeFiles = {
        html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Todo App</title>
</head>
<body>
    <div class="container">
        <h1>Todo App</h1>
        
        <div class="input-section">
            <input type="text" id="taskInput" placeholder="Add a new task..." />
            <button onclick="addTask()">Add Task</button>
        </div>

        <div class="tasks-container">
            <ul id="taskList"></ul>
        </div>
    </div>
</body>
</html>`,
        css: `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: #f5f5f5;
    padding: 20px;
}

.container {
    max-width: 600px;
    margin: 0 auto;
    background: white;
    border-radius: 10px;
    padding: 30px;
    box-shadow: 0 2px 20px rgba(0,0,0,0.1);
}

h1 {
    text-align: center;
    color: #333;
    margin-bottom: 30px;
}

.input-section {
    display: flex;
    gap: 10px;
    margin-bottom: 30px;
}

#taskInput {
    flex: 1;
    padding: 12px;
    border: 2px solid #e1e1e1;
    border-radius: 6px;
    font-size: 16px;
}

#taskInput:focus {
    outline: none;
    border-color: #007bff;
}

button {
    padding: 12px 20px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 16px;
    transition: background-color 0.2s;
}

button:hover {
    background-color: #0056b3;
}

.tasks-container {
    margin-top: 20px;
}

#taskList {
    list-style: none;
}

.task-item {
    display: flex;
    align-items: center;
    padding: 15px;
    margin-bottom: 10px;
    background-color: #f8f9fa;
    border-radius: 6px;
    border-left: 4px solid #007bff;
}

.task-item.completed {
    background-color: #e8f5e8;
    border-left-color: #28a745;
}

.task-item.completed .task-text {
    text-decoration: line-through;
    color: #6c757d;
}

.task-checkbox {
    margin-right: 15px;
    transform: scale(1.2);
}

.task-text {
    flex: 1;
    font-size: 16px;
}

.delete-btn {
    background-color: #dc3545;
    padding: 8px 12px;
    font-size: 14px;
    margin-left: 10px;
}

.delete-btn:hover {
    background-color: #c82333;
}`,
        javascript: `let tasks = [];
let taskId = 0;

function addTask() {
    const taskInput = document.getElementById('taskInput');
    const taskText = taskInput.value.trim();
    
    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }
    
    const task = {
        id: taskId++,
        text: taskText,
        completed: false
    };
    
    tasks.push(task);
    taskInput.value = '';
    renderTasks();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        renderTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';
    
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = \`task-item \${task.completed ? 'completed' : ''}\`;
        
        li.innerHTML = \`
            <input type="checkbox" class="task-checkbox" \${task.completed ? 'checked' : ''} 
                   onchange="toggleTask(\${task.id})">
            <span class="task-text">\${task.text}</span>
            <button class="delete-btn" onclick="deleteTask(\${task.id})">Delete</button>
        \`;
        
        taskList.appendChild(li);
    });
}

// Allow Enter key to add task
document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('taskInput');
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
});`
      };

      return {
        response: "Great choice! I've created a functional todo app with separate HTML, CSS, and JavaScript files. Features include:\n\n• Task creation and deletion\n• Mark tasks as complete with checkboxes\n• Clean, responsive design\n• Keyboard support (Enter to add tasks)\n• Visual feedback for completed tasks\n\nYou can see each file in separate tabs and preview the working application. Would you like me to add more features like priority levels, due dates, or local storage?",
        codeFiles
      };
    } else if (lowerMessage.includes('calculator')) {
      const codeFiles: CodeFiles = {
        html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Calculator</title>
</head>
<body>
    <div class="calculator">
        <div class="display">
            <input type="text" id="display" readonly>
        </div>
        
        <div class="buttons">
            <button class="btn clear" onclick="clearDisplay()">C</button>
            <button class="btn clear" onclick="deleteLast()">⌫</button>
            <button class="btn operator" onclick="appendToDisplay('/')">/</button>
            <button class="btn operator" onclick="appendToDisplay('*')">×</button>
            
            <button class="btn number" onclick="appendToDisplay('7')">7</button>
            <button class="btn number" onclick="appendToDisplay('8')">8</button>
            <button class="btn number" onclick="appendToDisplay('9')">9</button>
            <button class="btn operator" onclick="appendToDisplay('-')">-</button>
            
            <button class="btn number" onclick="appendToDisplay('4')">4</button>
            <button class="btn number" onclick="appendToDisplay('5')">5</button>
            <button class="btn number" onclick="appendToDisplay('6')">6</button>
            <button class="btn operator" onclick="appendToDisplay('+')">+</button>
            
            <button class="btn number" onclick="appendToDisplay('1')">1</button>
            <button class="btn number" onclick="appendToDisplay('2')">2</button>
            <button class="btn number" onclick="appendToDisplay('3')">3</button>
            <button class="btn equals" onclick="calculate()" rowspan="2">=</button>
            
            <button class="btn number zero" onclick="appendToDisplay('0')">0</button>
            <button class="btn number" onclick="appendToDisplay('.')">.</button>
        </div>
    </div>
</body>
</html>`,
        css: `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.calculator {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    padding: 30px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.display {
    margin-bottom: 20px;
}

#display {
    width: 100%;
    height: 80px;
    font-size: 2.5rem;
    text-align: right;
    padding: 0 20px;
    background: rgba(0, 0, 0, 0.3);
    border: none;
    border-radius: 10px;
    color: white;
    outline: none;
}

.buttons {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 15px;
    width: 320px;
}

.btn {
    height: 70px;
    border: none;
    border-radius: 15px;
    font-size: 1.5rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    outline: none;
    user-select: none;
}

.btn:hover {
    transform: scale(1.05);
}

.btn:active {
    transform: scale(0.95);
}

.number {
    background: rgba(255, 255, 255, 0.9);
    color: #333;
}

.number:hover {
    background: rgba(255, 255, 255, 1);
}

.operator {
    background: rgba(255, 165, 0, 0.8);
    color: white;
}

.operator:hover {
    background: rgba(255, 165, 0, 1);
}

.equals {
    background: rgba(34, 193, 195, 0.8);
    color: white;
    grid-row: span 2;
}

.equals:hover {
    background: rgba(34, 193, 195, 1);
}

.clear {
    background: rgba(255, 71, 87, 0.8);
    color: white;
}

.clear:hover {
    background: rgba(255, 71, 87, 1);
}

.zero {
    grid-column: span 2;
}`,
        javascript: `let display = document.getElementById('display');

function appendToDisplay(value) {
    if (display.value === '0' || display.value === 'Error') {
        display.value = '';
    }
    display.value += value;
}

function clearDisplay() {
    display.value = '';
}

function deleteLast() {
    display.value = display.value.slice(0, -1);
}

function calculate() {
    try {
        let expression = display.value.replace(/×/g, '*');
        let result = eval(expression);
        if (!isFinite(result)) {
            throw new Error('Division by zero');
        }
        result = Math.round(result * 100000000) / 100000000;
        display.value = result.toString();
    } catch (error) {
        display.value = 'Error';
        setTimeout(clearDisplay, 2000);
    }
}

document.addEventListener('keydown', function(event) {
    const key = event.key;
    if (key >= '0' && key <= '9' || key === '.') {
        appendToDisplay(key);
    } else if (key === '+' || key === '-' || key === '/' || key === '*') {
        appendToDisplay(key === '*' ? '×' : key);
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Escape') {
        clearDisplay();
    } else if (key === 'Backspace') {
        deleteLast();
    }
});`
      };

      return {
        response: "Perfect! I've created a beautiful calculator app with a modern glassmorphism design. Features include:\n\n• Basic arithmetic operations (+, -, ×, ÷)\n• Clear and delete functions\n• Keyboard support for all operations\n• Error handling for invalid expressions\n• Responsive design that works on mobile\n• Visual feedback with hover effects\n\nThe calculator is fully functional and ready to use. Try typing numbers or using your keyboard!",
        codeFiles
      };
    } else {
      return {
        response: "I'm here to help you build amazing web applications! I can create:\n\n• Interactive web apps with HTML, CSS, and JavaScript\n• Responsive designs that work on all devices\n• Modern UI components and layouts\n• Forms, dashboards, games, and utilities\n\nWhat type of web application would you like me to build? Some popular options:\n• Todo/Task Manager\n• Calculator\n• Weather App\n• Photo Gallery\n• Quiz App\n• Dashboard\n• Landing Page\n\nTry asking for a 'todo app' or 'calculator' to see a demo!"
      };
    }
  }, []);

  const getBotResponse = useCallback(async (userMessage: string): Promise<{ response: string; code?: string; codeFiles?: CodeFiles }> => {
    try {
      // Use a simpler approach - just pass the current user message for now to test API
      const result = await geminiService.generateResponse(userMessage, []);
      
      // Update conversation history after successful response
      setConversationHistory(prev => [
        ...prev,
          { role: 'user', parts: [{ text: `Generate advanced, production- ready HTML, CSS, and JS(modular, responsive, accessible, SEO / performance optimized) and output only code blocks labeled by filenames keep the reponse minimum.` userMessage }] },
        { role: 'model', parts: [{ text: result.response }] }
      ]);

      return result;
    } catch (error) {
      console.error('Error getting bot response, falling back to demo mode:', error);
      // Fall back to demo responses if API fails
      return simulateBotResponse(userMessage);
    }
  }, [geminiService, simulateBotResponse]);

  // Auto-scroll to bottom when new messages are added
  const scrollToBottom = useCallback(() => {
    const scrollContainer = chatScrollRef.current || fullScreenScrollRef.current;
    if (scrollContainer) {
      setTimeout(() => {
        // Find the scroll viewport within the ScrollArea
        const viewport = scrollContainer.closest('[data-radix-scroll-area-viewport]') || 
                        scrollContainer.parentElement?.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
          viewport.scrollTop = viewport.scrollHeight;
        } else {
          // Fallback to container itself
          scrollContainer.scrollTop = scrollContainer.scrollHeight;
        }
      }, 100);
    }
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleSendMessage = useCallback(async (content: string) => {
    // Redirect to auth if not authenticated
    if (!user) {
      setAuthMode('signin');
      setAuthDialogOpen(true);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      content,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Show code panel when user sends a message (if not already shown)
    if (!showCodePanel) {
      setShowCodePanel(true);
      setChatPanelSize(60); // Chat takes 60% of screen
    }

    // Get AI response
    try {
      const responseData = await getBotResponse(content);
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: responseData.response,
        isBot: true,
        timestamp: new Date(),
        code: responseData.code,
        codeFiles: responseData.codeFiles,
      };

      // Update current code/code files if provided
      if (responseData.codeFiles) {
        setCurrentCodeFiles(responseData.codeFiles);
        setCurrentCode(''); // Clear legacy code when we have new format
      } else if (responseData.code) {
        setCurrentCode(responseData.code);
        setCurrentCodeFiles(undefined); // Clear code files when we have legacy code
      }

      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    } catch (error) {
      console.error('Error handling message:', error);
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: "I apologize, but I encountered an error processing your message. Please try again.",
        isBot: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorResponse]);
      setIsTyping(false);
    }
  }, [getBotResponse, showCodePanel, user]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    handleSendMessage(suggestion);
  }, [handleSendMessage]);

  const handleResize = useCallback((newSize: number) => {
    setChatPanelSize(Math.max(30, Math.min(70, newSize)));
  }, []);

  // Show loading screen while checking authentication
  if (isLoadingAuth) {
    return (
      <ErrorBoundary>
        <div className={`${isDark ? 'dark' : ''} h-screen flex items-center justify-center bg-background`}>
          <div className="flex items-center gap-3">
            <ShaderAvatar size={40} hasActiveReminders={true} hasUpcomingReminders={false} disableCenterDimming={false} />
            <span className="text-lg">Loading...</span>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  // Show landing page if user is not authenticated
  if (!user) {
    return (
      <ErrorBoundary>
        <LandingPage
          onSignIn={handleSignInClick}
          onSignUp={handleSignUpClick}
          onGetStarted={handleGetStarted}
          isDark={isDark}
        />
        <AuthDialog
          isOpen={authDialogOpen}
          onClose={() => setAuthDialogOpen(false)}
          mode={authMode}
          onModeChange={setAuthMode}
          onAuthSuccess={handleAuthSuccess}
        />
      </ErrorBoundary>
    );
  }

  // Main chat interface for authenticated users
  return (
    <ErrorBoundary>
      <div className={`${isDark ? 'dark' : ''} h-screen flex flex-col bg-background text-foreground overflow-hidden`}>
        <ChatHeader 
          onThemeToggle={toggleTheme} 
          isDark={isDark}
          user={user}
          accessToken={accessToken}
          currentMessages={messages}
          currentCodeFiles={currentCodeFiles}
          currentCode={currentCode}
          onNewProject={handleNewProject}
          onLoadProject={handleLoadProject}
          onSignOut={handleSignOut}
        />
        
        <div className="flex-1 min-h-0">
          {showCodePanel ? (
            <div className="h-full flex">
              <div 
                className="flex flex-col border-r border-border transition-all duration-300"
                style={{ width: `${chatPanelSize}%` }}
              >
                <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                  <ScrollArea className="flex-1 h-full">
                    <div ref={chatScrollRef} className="max-w-4xl mx-auto pb-4">
                      {messages.map((message) => (
                        <ChatMessage
                          key={message.id}
                          message={message.content}
                          isBot={message.isBot}
                          timestamp={message.timestamp}
                        />
                      ))}
                      
                      {isTyping && (
                        <div className="flex gap-3 p-4 bg-accent/50">
                          <div className="flex-shrink-0 relative">
                            <ShaderAvatar 
                              size={32} 
                              hasActiveReminders={true}
                              hasUpcomingReminders={false}
                              disableCenterDimming={false}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="flex space-x-1">
                                <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
                                <div className="w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                <div className="w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                              </div>
                            </div>
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm text-foreground">Kronos</span>
                              <span className="text-xs text-muted-foreground">typing...</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>

                  {messages.length === 1 && (
                    <SuggestionChips 
                      suggestions={suggestions}
                      onSuggestionClick={handleSuggestionClick}
                    />
                  )}
                </div>

                <div className="p-4 border-t border-border">
                  <ChatInput 
                    onSendMessage={handleSendMessage}
                    disabled={isTyping}
                  />
                </div>
              </div>

              <div 
                className="w-1 bg-border hover:bg-primary/20 cursor-col-resize transition-colors flex-shrink-0"
                onMouseDown={(e) => {
                  e.preventDefault();
                  const startX = e.clientX;
                  const startSize = chatPanelSize;
                  
                  const handleMouseMove = (e: MouseEvent) => {
                    const deltaX = e.clientX - startX;
                    const containerWidth = window.innerWidth;
                    const deltaPercent = (deltaX / containerWidth) * 100;
                    handleResize(startSize + deltaPercent);
                  };
                  
                  const handleMouseUp = () => {
                    document.removeEventListener('mousemove', handleMouseMove);
                    document.removeEventListener('mouseup', handleMouseUp);
                  };
                  
                  document.addEventListener('mousemove', handleMouseMove);
                  document.addEventListener('mouseup', handleMouseUp);
                }}
              />

              <div 
                className="flex-1 min-w-0"
                style={{ width: `${100 - chatPanelSize}%` }}
              >
                <CodePanel 
                  code={currentCode}
                  codeFiles={currentCodeFiles}
                  isVisible={showCodePanel}
                  onCodeChange={(newCodeFiles) => {
                    setCurrentCodeFiles(newCodeFiles);
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {messages.length === 1 ? (
                // First message state - center the content with chat input at bottom
                <div className="flex-1 flex flex-col">
                  <div className="flex-1 flex items-center justify-center">
                    <div className="max-w-4xl mx-auto px-4">
                      {messages.map((message) => (
                        <ChatMessage
                          key={message.id}
                          message={message.content}
                          isBot={message.isBot}
                          timestamp={message.timestamp}
                        />
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex flex-col justify-end p-[0px]">
                    <SuggestionChips 
                      suggestions={suggestions}
                      onSuggestionClick={handleSuggestionClick}
                    />
                    
                    <div className="max-w-4xl mx-auto w-full p-4">
                      <ChatInput 
                        onSendMessage={handleSendMessage}
                        disabled={isTyping}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                // Multiple messages state - normal scroll layout
                <>
                  <ScrollArea className="flex-1 h-full">
                    <div ref={fullScreenScrollRef} className="max-w-4xl mx-auto pb-4">
                      {messages.map((message) => (
                        <ChatMessage
                          key={message.id}
                          message={message.content}
                          isBot={message.isBot}
                          timestamp={message.timestamp}
                        />
                      ))}
                      
                      {isTyping && (
                        <div className="flex gap-3 p-4 bg-accent/50">
                          <div className="flex-shrink-0 relative">
                            <ShaderAvatar 
                              size={32} 
                              hasActiveReminders={true}
                              hasUpcomingReminders={false}
                              disableCenterDimming={false}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="flex space-x-1">
                                <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
                                <div className="w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                <div className="w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                              </div>
                            </div>
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm text-foreground">Kronos</span>
                              <span className="text-xs text-muted-foreground">typing...</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>

                  <div className="max-w-4xl mx-auto w-full p-4 border-t border-border">
                    <ChatInput 
                      onSendMessage={handleSendMessage}
                      disabled={isTyping}
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Auth Dialog for when user tries to interact without being authenticated */}
        <AuthDialog
          isOpen={authDialogOpen}
          onClose={() => setAuthDialogOpen(false)}
          mode={authMode}
          onModeChange={setAuthMode}
          onAuthSuccess={handleAuthSuccess}
        />
      </div>
    </ErrorBoundary>
  );
}