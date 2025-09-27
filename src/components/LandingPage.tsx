import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ChevronDown, ArrowRight, Search, Shield, Zap } from 'lucide-react';
import { ShaderAvatar } from './ShaderAvatar';

interface LandingPageProps {
  onSignIn: () => void;
  onSignUp: () => void;
  onGetStarted: () => void;
  isDark: boolean;
}

export function LandingPage({ onSignIn, onSignUp, onGetStarted, isDark }: LandingPageProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // This will trigger the sign-up flow since user needs to be authenticated
    onGetStarted();
  };

  return (
    <div className={`${isDark ? 'dark' : ''} min-h-screen bg-background text-foreground`}>
      {/* Header */}
      <header className="border-b border-border/50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">K</span>
              </div>
              <span className="text-lg font-semibold tracking-wide">KRONOS</span>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <div className="flex items-center space-x-1 cursor-pointer hover:text-primary transition-colors">
                <span>Product</span>
                <ChevronDown className="w-4 h-4" />
              </div>
              <div className="flex items-center space-x-1 cursor-pointer hover:text-primary transition-colors">
                <span>Company</span>
                <ChevronDown className="w-4 h-4" />
              </div>
              <div className="flex items-center space-x-1 cursor-pointer hover:text-primary transition-colors">
                <span>Security</span>
                <ChevronDown className="w-4 h-4" />
              </div>
              <div className="flex items-center space-x-1 cursor-pointer hover:text-primary transition-colors">
                <span>Help</span>
                <ChevronDown className="w-4 h-4" />
              </div>
            </nav>

            {/* Auth Buttons */}
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                onClick={onSignIn}
                className="text-foreground hover:text-primary"
              >
                Log in
              </Button>
              <Button 
                onClick={onSignUp}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Sign up for free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-16">
        {/* Get Started Button */}
        <div className="text-center mb-12">
          <Button 
            onClick={onGetStarted}
            variant="outline"
            className="mb-8 border-primary/20 text-primary hover:bg-primary/10"
          >
            <Zap className="w-4 h-4 mr-2" />
            Get started for free
          </Button>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          {/* Kronos GLSL Shader Avatar */}
          <div className="flex justify-center mb-12">
            <div className="relative">
              <ShaderAvatar 
                size={300} 
                hasActiveReminders={true}
                hasUpcomingReminders={false}
                disableCenterDimming={false}
                className="drop-shadow-2xl"
              />
              {/* Outer glow effect */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-blue-500/20 blur-xl -z-10 animate-pulse"></div>
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight">
            Discover yourself —
            <br />
            <span className="text-muted-foreground">Before anyone else does</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            KRONOS continuously scans the digital spectrum — surface web, leaks, 
            breaches, and dark web markets — to uncover and remove your personal 
            data. Proactive defense. Total monitoring. Total protection.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button 
              onClick={onSignUp}
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 text-lg"
            >
              Sign up for free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              onClick={onSignIn}
              variant="outline"
              size="lg"
              className="border-primary/20 text-foreground hover:bg-primary/10 px-8 py-3 text-lg"
            >
              Log in
            </Button>
          </div>
        </div>

        {/* Search Interface */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="relative">
            <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
              <form onSubmit={handleSearchSubmit} className="space-y-6">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Send a message..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-14 pl-6 pr-12 text-lg bg-background border-border rounded-xl focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="absolute right-2 top-2 h-10 w-10 p-0 bg-primary hover:bg-primary/90"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>

                {/* Search Options */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Search className="w-4 h-4" />
                    <span>Light Search</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Shield className="w-4 h-4" />
                    <span>Deep Search</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Zap className="w-4 h-4" />
                    <span>Supersearch</span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    ⌘ Fast and brief summary scan.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Trust Indicator */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Trusted by people at leading organizations
          </p>
        </div>
      </main>
    </div>
  );
}