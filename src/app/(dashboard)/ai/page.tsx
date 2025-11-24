'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// import { Textarea } from '@/components/ui/textarea'; // 👈 REMOVED: To fix ESLint warning
import { Sparkles, Send, Loader2, Bot } from 'lucide-react';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AIPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.content }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get AI response');
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Error', {
        description: 'Failed to get AI response. Please check the API key and model.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground flex items-center">
          <Sparkles className="mr-3 h-8 w-8 text-purple-600 dark:text-purple-400" />
          AI Assistant
        </h2>
        <p className="mt-2 text-muted-foreground">
          Get help with your projects, issues, and tasks
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader>
              <CardTitle>Chat with AI</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 p-6">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <Bot className="h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      Start a conversation
                    </h3>
                    <p className="text-muted-foreground max-w-sm">
                      Ask me anything about your projects, issues, or get help
                      with project management
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message, index) => (
                      <div
                        key={index}
                        className={`flex ${
                          message.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`rounded-lg p-4 ${
                            message.role === 'user'
                              ? 'bg-primary text-primary-foreground max-w-[75%]'
                              : 'bg-muted text-foreground max-w-[90%]'
                          }`}
                        >
                          {/* 👈 FIX: Wrap ReactMarkdown in a div to apply className */}
                          <div className="prose dark:prose-invert">
                            <ReactMarkdown>
                              {message.content}
                            </ReactMarkdown>
                          </div>
                          <p
                            className={`text-xs mt-2 ${
                              message.role === 'user'
                                ? 'text-primary-foreground/70'
                                : 'text-muted-foreground'
                            }`}
                          >
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-muted rounded-lg p-4">
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </ScrollArea>
              <form onSubmit={handleSend} className="p-6 border-t">
                <div className="flex space-x-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask me anything..."
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={isLoading || !input.trim()}>
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Quick Prompts */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Quick Prompts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start text-left"
                onClick={() => handleQuickPrompt('What are my most urgent tasks?')}
              >
                What are my most urgent tasks?
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-left"
                onClick={() =>
                  handleQuickPrompt('Help me prioritize my issues')
                }
              >
                Help me prioritize my issues
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-left"
                onClick={() =>
                  handleQuickPrompt('Suggest improvements for my project')
                }
              >
                Suggest improvements for my project
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-left"
                onClick={() =>
                  handleQuickPrompt('What issues need my attention?')
                }
              >
                What issues need my attention?
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-left"
                onClick={() =>
                  handleQuickPrompt('Generate a project status report')
                }
              >
                Generate a project status report
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}