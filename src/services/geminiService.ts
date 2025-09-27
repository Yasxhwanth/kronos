interface CodeFiles {
  html?: string;
  css?: string;
  javascript?: string;
}

interface GeminiResponse {
  response: string;
  code?: string;
  codeFiles?: CodeFiles;
}

interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

class GeminiService {
  private apiKey: string;
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateResponse(userMessage: string, conversationHistory: GeminiMessage[] = []): Promise<GeminiResponse> {
    try {
      // Build the conversation history
      const messages: GeminiMessage[] = [
        {
          role: 'user',
          parts: [{
            text: `You are Kronos, an AI assistant that helps users build web applications. 

IMPORTANT INSTRUCTIONS:
1. Always provide helpful, detailed responses about app development
2. When generating code for web applications, create separate HTML, CSS, and JavaScript files
3. Focus on modern web development using vanilla HTML, CSS, and JavaScript
4. Make applications responsive and accessible
5. Use modern CSS features like Flexbox and Grid
6. Write clean, production-ready code with comments
7. Ensure all generated code works together as a complete web application

Format your response as follows:
- Provide a helpful explanation about the application you're building
- Include separate code blocks for each file type:

\`\`\`html
<!-- Complete HTML structure -->
\`\`\`

\`\`\`css
/* Complete CSS styling */
\`\`\`

\`\`\`javascript
// Complete JavaScript functionality
\`\`\`

User's message: ${userMessage}`
          }]
        },
        ...conversationHistory,
      ];

      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: messages,
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 8192,
          },
          safetySettings: [
            {
              category: 'HARM_CATEGORY_HARASSMENT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              category: 'HARM_CATEGORY_HATE_SPEECH',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE'
            }
          ]
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.candidates || data.candidates.length === 0) {
        throw new Error('No response generated from Gemini API');
      }

      const generatedText = data.candidates[0].content.parts[0].text;
      
      // Extract separate code files from the response
      const htmlMatch = generatedText.match(/```html\n([\s\S]*?)```/);
      const cssMatch = generatedText.match(/```css\n([\s\S]*?)```/);
      const jsMatch = generatedText.match(/```javascript\n([\s\S]*?)```/);
      
      // Also check for legacy React/TSX code for backward compatibility
      const reactMatch = generatedText.match(/```(?:tsx|typescript|jsx|react)\n([\s\S]*?)```/);
      
      const codeFiles: CodeFiles = {};
      if (htmlMatch) codeFiles.html = htmlMatch[1].trim();
      if (cssMatch) codeFiles.css = cssMatch[1].trim();
      if (jsMatch) codeFiles.javascript = jsMatch[1].trim();
      
      // Legacy support for React code
      const legacyCode = reactMatch ? reactMatch[1].trim() : undefined;
      
      // Remove all code blocks from the main response
      const response_text = generatedText
        .replace(/```html\n[\s\S]*?```/g, '')
        .replace(/```css\n[\s\S]*?```/g, '')
        .replace(/```javascript\n[\s\S]*?```/g, '')
        .replace(/```(?:tsx|typescript|jsx|react)\n[\s\S]*?```/g, '')
        .trim();

      return {
        response: response_text || generatedText,
        code: legacyCode,
        codeFiles: Object.keys(codeFiles).length > 0 ? codeFiles : undefined
      };

    } catch (error) {
      console.error('Gemini API error:', error);
      
      // Fallback response
      return {
        response: "I apologize, but I'm having trouble connecting to my AI service right now. Please check your API key configuration or try again later.",
      };
    }
  }

  // Test connection to API
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.generateResponse("Hello, can you help me build apps?");
      return response.response.length > 0;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}

export { GeminiService, type GeminiResponse, type GeminiMessage, type CodeFiles };