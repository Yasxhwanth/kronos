import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { ExternalLink, Key, Shield, Zap } from 'lucide-react';

interface ApiConfigProps {
  onApiKeySet: (apiKey: string) => void;
  onConnectSupabase: () => void;
}

export function ApiConfig({ onApiKeySet, onConnectSupabase }: ApiConfigProps) {
  const [apiKey, setApiKey] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handleSetApiKey = () => {
    if (apiKey.trim()) {
      setIsValidating(true);
      // Simulate validation delay
      setTimeout(() => {
        onApiKeySet(apiKey.trim());
        setIsValidating(false);
      }, 1000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <Zap className="h-12 w-12 mx-auto text-primary" />
        <h1>Power Up Kronos with AI</h1>
        <p className="text-muted-foreground">
          Connect Google Gemini 2.0 Flash to unlock advanced AI capabilities
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              Direct API Key
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter your Gemini API key directly. Less secure but quick to set up.
            </p>
            
            <div className="space-y-2">
              <Label htmlFor="apiKey">Gemini API Key</Label>
              <Input
                id="apiKey"
                type="password"
                placeholder="AIza..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSetApiKey()}
              />
            </div>

            <Button 
              onClick={handleSetApiKey} 
              className="w-full"
              disabled={!apiKey.trim() || isValidating}
            >
              {isValidating ? 'Validating...' : 'Set API Key'}
            </Button>

            <Alert>
              <AlertDescription className="text-xs">
                Get your free API key from{' '}
                <a 
                  href="https://makersuite.google.com/app/apikey" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline inline-flex items-center gap-1"
                >
                  Google AI Studio <ExternalLink className="h-3 w-3" />
                </a>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Supabase Integration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Store API keys securely with Supabase. Recommended for production apps.
            </p>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                Secure key storage
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Key className="h-4 w-4" />
                Environment management
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Zap className="h-4 w-4" />
                Easy deployment
              </div>
            </div>

            <Button 
              onClick={onConnectSupabase} 
              variant="outline" 
              className="w-full"
            >
              Connect Supabase
            </Button>

            <Alert>
              <AlertDescription className="text-xs">
                Supabase provides secure backend services for web applications
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <h3 className="mb-2">Why Google Gemini 2.0 Flash?</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Lightning-fast response times</li>
            <li>• Advanced code generation capabilities</li>
            <li>• Multimodal understanding (text, images, code)</li>
            <li>• Latest AI technology from Google</li>
            <li>• Free tier with generous limits</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}