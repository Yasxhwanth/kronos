import { useState, memo, useEffect, useRef, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Copy, Download, Eye, Code, FileText, Edit, Save } from 'lucide-react';
import { CodeFiles } from '../services/geminiService';

interface CodePanelProps {
  code: string;
  codeFiles?: CodeFiles;
  isVisible: boolean;
  onCodeChange?: (newCodeFiles: CodeFiles) => void;
}

const CodePanel = memo(function CodePanel({ code, codeFiles, isVisible, onCodeChange }: CodePanelProps) {
  const [activeTab, setActiveTab] = useState('preview');
  const [isEditing, setIsEditing] = useState<{[key: string]: boolean}>({});
  const [editableCodeFiles, setEditableCodeFiles] = useState<CodeFiles>({});
  const previewRef = useRef<HTMLIFrameElement>(null);
  const currentBlobUrlRef = useRef<string | null>(null);

  // Update editable code files when props change
  useEffect(() => {
    if (codeFiles) {
      setEditableCodeFiles({ ...codeFiles });
    }
  }, [codeFiles]);

  const updatePreview = useCallback(() => {
    const currentCodeFiles = Object.keys(editableCodeFiles).length > 0 ? editableCodeFiles : codeFiles;
    if (!currentCodeFiles || !previewRef.current) return;

    // Clean up previous blob URL
    if (currentBlobUrlRef.current) {
      URL.revokeObjectURL(currentBlobUrlRef.current);
      currentBlobUrlRef.current = null;
    }

    const { html = '', css = '', javascript = '' } = currentCodeFiles;
    
    const previewHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Preview</title>
    <style>
        body { 
            margin: 0; 
            padding: 20px; 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            background-color: #ffffff;
            color: #000000;
        }
        ${css}
    </style>
</head>
<body>
    ${html}
    <script>
        try {
            ${javascript}
        } catch (error) {
            console.error('Preview script error:', error);
        }
    </script>
</body>
</html>`;

    const blob = new Blob([previewHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    currentBlobUrlRef.current = url;
    
    // Use srcdoc for better compatibility and immediate loading
    previewRef.current.srcdoc = previewHTML;
  }, [codeFiles, editableCodeFiles]);

  // Update preview when code files change or when switching to preview tab
  useEffect(() => {
    const currentCodeFiles = Object.keys(editableCodeFiles).length > 0 ? editableCodeFiles : codeFiles;
    if (currentCodeFiles && previewRef.current && activeTab === 'preview') {
      updatePreview();
    }
  }, [codeFiles, editableCodeFiles, updatePreview, activeTab]);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (currentBlobUrlRef.current) {
        URL.revokeObjectURL(currentBlobUrlRef.current);
      }
    };
  }, []);

  const copyToClipboard = async (content: string, type: string) => {
    try {
      await navigator.clipboard.writeText(content);
      // Create a simple toast notification
      const toast = document.createElement('div');
      toast.textContent = `${type} copied to clipboard!`;
      toast.className = 'fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-opacity duration-300';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => document.body.removeChild(toast), 300);
      }, 2000);
    } catch (err) {
      console.error(`Failed to copy ${type}:`, err);
      // Show error toast
      const toast = document.createElement('div');
      toast.textContent = `Failed to copy ${type}`;
      toast.className = 'fixed top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-opacity duration-300';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => document.body.removeChild(toast), 300);
      }, 2000);
    }
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAll = () => {
    const currentCodeFiles = Object.keys(editableCodeFiles).length > 0 ? editableCodeFiles : codeFiles;
    if (currentCodeFiles) {
      if (currentCodeFiles.html) downloadFile(currentCodeFiles.html, 'index.html', 'text/html');
      if (currentCodeFiles.css) downloadFile(currentCodeFiles.css, 'styles.css', 'text/css');
      if (currentCodeFiles.javascript) downloadFile(currentCodeFiles.javascript, 'script.js', 'text/javascript');
    } else if (code) {
      downloadFile(code, 'generated-code.tsx', 'text/plain');
    }
  };

  const toggleEdit = (fileType: 'html' | 'css' | 'javascript') => {
    setIsEditing(prev => ({
      ...prev,
      [fileType]: !prev[fileType]
    }));
  };

  const saveChanges = (fileType: 'html' | 'css' | 'javascript') => {
    if (onCodeChange) {
      onCodeChange(editableCodeFiles);
    }
    toggleEdit(fileType);
  };

  const handleCodeChange = (fileType: 'html' | 'css' | 'javascript', newContent: string) => {
    setEditableCodeFiles(prev => {
      const updated = {
        ...prev,
        [fileType]: newContent
      };
      
      // Trigger preview update after a short delay when editing
      if (activeTab === 'preview') {
        setTimeout(() => updatePreview(), 300);
      }
      
      return updated;
    });
  };

  if (!isVisible) return null;

  const currentCodeFiles = Object.keys(editableCodeFiles).length > 0 ? editableCodeFiles : codeFiles;
  const hasCodeFiles = currentCodeFiles && (currentCodeFiles.html || currentCodeFiles.css || currentCodeFiles.javascript);

  return (
    <div className="h-full flex flex-col bg-card border-l border-border">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="font-medium">Generated Code</h3>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={downloadAll}
            className="h-8 w-8 p-0"
            title="Download all files"
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value);
        if (value === 'preview') {
          // Refresh preview when switching to preview tab
          setTimeout(() => updatePreview(), 100);
        }
      }} className="flex-1 flex flex-col">
        <div className="px-4 pt-2">
          <TabsList className={`grid w-full ${hasCodeFiles ? 'grid-cols-4' : 'grid-cols-2'}`}>
            <TabsTrigger value="preview" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Preview
            </TabsTrigger>
            {hasCodeFiles ? (
              <>
                <TabsTrigger value="html" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  HTML
                </TabsTrigger>
                <TabsTrigger value="css" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  CSS
                </TabsTrigger>
                <TabsTrigger value="javascript" className="flex items-center gap-2">
                  <Code className="h-4 w-4" />
                  JS
                </TabsTrigger>
              </>
            ) : (
              <TabsTrigger value="code" className="flex items-center gap-2">
                <Code className="h-4 w-4" />
                Code
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden">
          <TabsContent value="preview" className="h-full m-0 p-4 data-[state=active]:flex data-[state=active]:flex-col">
            <div className="flex-1 bg-white rounded-lg border border-border overflow-hidden">
              {hasCodeFiles ? (
                <iframe
                  ref={previewRef}
                  className="w-full h-full border-0 bg-white"
                  title="Code Preview"
                  sandbox="allow-scripts allow-same-origin allow-forms"
                  loading="lazy"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <Eye className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Preview will appear here when code is generated</p>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {hasCodeFiles ? (
            <>
              <TabsContent value="html" className="h-full m-0 p-4 data-[state=active]:flex data-[state=active]:flex-col">
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between mb-2 flex-shrink-0">
                    <span className="text-sm font-medium">index.html</span>
                    <div className="flex items-center gap-1">
                      {isEditing.html ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => saveChanges('html')}
                          className="h-8 w-8 p-0"
                          title="Save changes"
                        >
                          <Save className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleEdit('html')}
                          className="h-8 w-8 p-0"
                          title="Edit code"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(currentCodeFiles.html || '', 'HTML')}
                        className="h-8 w-8 p-0"
                        title="Copy to clipboard"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {isEditing.html ? (
                    <div className="flex-1 overflow-hidden">
                      <Textarea
                        value={editableCodeFiles.html || ''}
                        onChange={(e) => handleCodeChange('html', e.target.value)}
                        className="w-full h-full code-content resize-none overflow-auto border-0 bg-muted/50 rounded-lg p-4"
                        placeholder="<!-- HTML code will appear here -->"
                      />
                    </div>
                  ) : (
                    <ScrollArea className="flex-1 w-full h-full code-container">
                      <div className="p-4">
                        <pre className="bg-muted/50 rounded-lg p-4 text-sm min-h-full overflow-visible">
                          <code className="text-foreground code-content whitespace-pre-wrap break-words block">
                            {currentCodeFiles.html || "<!-- HTML code will appear here -->"}
                          </code>
                        </pre>
                      </div>
                    </ScrollArea>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="css" className="h-full m-0 p-4 data-[state=active]:flex data-[state=active]:flex-col">
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between mb-2 flex-shrink-0">
                    <span className="text-sm font-medium">styles.css</span>
                    <div className="flex items-center gap-1">
                      {isEditing.css ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => saveChanges('css')}
                          className="h-8 w-8 p-0"
                          title="Save changes"
                        >
                          <Save className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleEdit('css')}
                          className="h-8 w-8 p-0"
                          title="Edit code"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(currentCodeFiles.css || '', 'CSS')}
                        className="h-8 w-8 p-0"
                        title="Copy to clipboard"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {isEditing.css ? (
                    <div className="flex-1 overflow-hidden">
                      <Textarea
                        value={editableCodeFiles.css || ''}
                        onChange={(e) => handleCodeChange('css', e.target.value)}
                        className="w-full h-full code-content resize-none overflow-auto border-0 bg-muted/50 rounded-lg p-4"
                        placeholder="/* CSS styles will appear here */"
                      />
                    </div>
                  ) : (
                    <ScrollArea className="flex-1 w-full h-full code-container">
                      <div className="p-4">
                        <pre className="bg-muted/50 rounded-lg p-4 text-sm min-h-full overflow-visible">
                          <code className="text-foreground code-content whitespace-pre-wrap break-words block">
                            {currentCodeFiles.css || "/* CSS styles will appear here */"}
                          </code>
                        </pre>
                      </div>
                    </ScrollArea>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="javascript" className="h-full m-0 p-4 data-[state=active]:flex data-[state=active]:flex-col">
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between mb-2 flex-shrink-0">
                    <span className="text-sm font-medium">script.js</span>
                    <div className="flex items-center gap-1">
                      {isEditing.javascript ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => saveChanges('javascript')}
                          className="h-8 w-8 p-0"
                          title="Save changes"
                        >
                          <Save className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleEdit('javascript')}
                          className="h-8 w-8 p-0"
                          title="Edit code"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(currentCodeFiles.javascript || '', 'JavaScript')}
                        className="h-8 w-8 p-0"
                        title="Copy to clipboard"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {isEditing.javascript ? (
                    <div className="flex-1 overflow-hidden">
                      <Textarea
                        value={editableCodeFiles.javascript || ''}
                        onChange={(e) => handleCodeChange('javascript', e.target.value)}
                        className="w-full h-full code-content resize-none overflow-auto border-0 bg-muted/50 rounded-lg p-4"
                        placeholder="// JavaScript code will appear here"
                      />
                    </div>
                  ) : (
                    <ScrollArea className="flex-1 w-full h-full code-container">
                      <div className="p-4">
                        <pre className="bg-muted/50 rounded-lg p-4 text-sm min-h-full overflow-visible">
                          <code className="text-foreground code-content whitespace-pre-wrap break-words block">
                            {currentCodeFiles.javascript || "// JavaScript code will appear here"}
                          </code>
                        </pre>
                      </div>
                    </ScrollArea>
                  )}
                </div>
              </TabsContent>
            </>
          ) : (
            <TabsContent value="code" className="h-full m-0 p-4 data-[state=active]:flex data-[state=active]:flex-col">
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-2 flex-shrink-0">
                  <span className="text-sm font-medium">generated-code.tsx</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(code, 'code')}
                    className="h-8 w-8 p-0"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <ScrollArea className="flex-1 w-full h-full code-container">
                  <div className="p-4">
                    <pre className="bg-muted/50 rounded-lg p-4 text-sm min-h-full overflow-visible">
                      <code className="text-foreground code-content whitespace-pre-wrap break-words block">
                        {code || "// Generated code will appear here..."}
                      </code>
                    </pre>
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>
          )}
        </div>
      </Tabs>
    </div>
  );
});

export { CodePanel };