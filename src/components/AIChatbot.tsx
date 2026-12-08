"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { MessageCircle, Send, X, Bot, User, Loader2, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Movie {
  tmdb_id: number;
  title: string;
  overview: string;
  rating: number;
  poster: string;
  url: string;
}

interface WebhookResponse {
  message: string;
  results?: Movie[];
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  movies?: Movie[];
  timestamp: Date;
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I'm your CinemaHub AI assistant. What kind of movies are you in the mood for today? 🍿",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setShowTooltip(false);
      setHasInteracted(true);
    }
  }, [messages.length, isOpen, scrollToBottom]);

  // Engagement timer logic
  useEffect(() => {
    if (!isOpen && !hasInteracted) {
      timerRef.current = setTimeout(() => {
        setShowTooltip(true);
      }, 10000); // 10 seconds for more engagement after page load
    }
    
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isOpen, hasInteracted]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("https://n8n.gloryofsport.com/webhook/cinemahub-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: input }),
      });

      if (!response.ok) throw new Error("Failed to fetch recommendations");

      const data: WebhookResponse = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message,
        movies: data.results,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error while fetching recommendations. Please try again later.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <aside 
      className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end pointer-events-none"
      aria-label="AI Movie Recommendation Assistant"
    >
      {/* Pop Animation Engagement Tooltip */}
      <AnimatePresence>
        {showTooltip && !isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20, x: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
            className="mb-4 pointer-events-auto relative"
          >
            <div 
              className="bg-primary text-primary-foreground px-4 py-2 rounded-2xl rounded-br-none shadow-2xl shadow-primary/20 flex items-center gap-3 ring-1 ring-white/20 whitespace-nowrap group"
              role="status"
            >
              <p className="text-xs font-bold tracking-tight">Need a movie recommendation?</p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTooltip(false);
                  setHasInteracted(true);
                }}
                className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
                aria-label="Close recommendation tip"
              >
                <X className="w-3 h-3" />
              </button>
              
              {/* Tooltip Arrow - Offset to align with bigger icon */}
              <div className="absolute bottom-[-10px] right-[10px] w-0 h-0 border-l-[10px] border-l-transparent border-t-[10px] border-t-primary" aria-hidden="true" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="mb-4 pointer-events-auto"
            role="dialog"
            aria-modal="false"
            aria-label="CinemaHub Movie Assistant Chat"
          >
            <Card className="w-[300px] sm:w-[380px] h-[520px] flex flex-col shadow-2xl border-primary/20 bg-background/95 backdrop-blur-xl overflow-hidden rounded-3xl ring-1 ring-white/10">
              <CardHeader className="p-4 border-b bg-gradient-to-r from-primary/10 via-primary/5 to-transparent flex flex-row items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 overflow-hidden">
                      <Bot className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-background animate-pulse" aria-label="Assistant Online" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold">
                      Assistant
                    </CardTitle>
                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest leading-none">CinemaHub Helper</span>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors" 
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat window"
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>

              <CardContent className="flex-1 p-0 overflow-hidden bg-dot-pattern">
                <ScrollArea className="h-full px-4 py-3" role="log" aria-live="polite">
                  <div className="space-y-6">
                    {messages.map((m, idx) => (
                      <motion.div 
                        key={m.id}
                        initial={{ opacity: 0, x: m.role === "user" ? 20 : -20, y: 10 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        transition={{ delay: idx === messages.length - 1 ? 0.1 : 0 }}
                        className={cn("flex gap-3", m.role === "user" ? "flex-row-reverse" : "flex-row")}
                      >
                        <Avatar className={cn("w-7 h-7 shrink-0 border border-border shadow-sm transition-transform hover:scale-110 overflow-hidden", m.role === "assistant" ? "bg-primary/5" : "bg-muted")}>
                          {m.role === "assistant" ? (
                            <div className="w-full h-full flex items-center justify-center p-0.5">
                              <Bot className="w-4 h-4 text-primary" />
                            </div>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <User className="w-3 h-3 text-foreground/70" />
                            </div>
                          )}
                        </Avatar>
                        <div className={cn("flex flex-col gap-2 max-w-[85%]", m.role === "user" ? "items-end" : "items-start")}>
                          <div
                            className={cn(
                              "rounded-2xl px-4 py-2.5 text-sm shadow-sm leading-relaxed",
                              m.role === "user" 
                                ? "bg-primary text-primary-foreground rounded-tr-none font-medium" 
                                : "bg-muted text-foreground rounded-tl-none ring-1 ring-border/5"
                            )}
                          >
                            {m.content}
                          </div>

                          {/* Movie Recommendations */}
                          {m.movies && m.movies.length > 0 && (
                            <div 
                              className="grid grid-cols-1 gap-2.5 mt-3 w-full"
                              aria-label="Recommended Movies"
                            >
                              {m.movies.map((movie, index) => (
                                <motion.div
                                  key={movie.tmdb_id}
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: 0.3 + index * 0.1 }}
                                >
                                  <Link 
                                    href={movie.url} 
                                    className="group block"
                                    aria-label={`View details for ${movie.title}`}
                                  >
                                    <div className="bg-card/50 hover:bg-accent border border-border/40 rounded-2xl overflow-hidden transition-all duration-300 flex h-28 hover:shadow-xl hover:shadow-primary/5 group-hover:-translate-y-0.5">
                                      <div className="relative w-20 h-full shrink-0 overflow-hidden">
                                        <Image
                                          src={movie.poster}
                                          alt={`${movie.title} Poster`}
                                          fill
                                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                                          sizes="80px"
                                        />
                                      </div>
                                      <div className="p-3 flex flex-col justify-between overflow-hidden flex-1">
                                        <div>
                                          <h4 className="text-xs font-bold truncate group-hover:text-primary transition-colors pr-2">{movie.title}</h4>
                                          <p className="text-[10px] text-muted-foreground line-clamp-2 mt-1 leading-tight">{movie.overview}</p>
                                        </div>
                                        <div className="flex items-center justify-between">
                                          <Badge variant="secondary" className="text-[9px] px-2 py-0 h-4 font-bold bg-primary/10 text-primary border-none">
                                            ⭐ {movie.rating.toFixed(1)}
                                          </Badge>
                                          <div className="text-[10px] text-primary flex items-center gap-1 font-bold">
                                            Details <Play className="w-2.5 h-2.5 fill-current" />
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </Link>
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    {isLoading && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex gap-3"
                        aria-busy="true"
                        aria-label="Assistant is looking for movies..."
                      >
                        <Avatar className="w-7 h-7 shrink-0 border border-border bg-primary/5 p-0.5 overflow-hidden">
                          <div className="w-full h-full flex items-center justify-center">
                            <Bot className="w-4 h-4 text-primary" />
                          </div>
                        </Avatar>
                        <div className="bg-muted rounded-2xl rounded-tl-none px-4 py-2.5 text-sm shadow-sm flex items-center gap-3">
                           <div className="flex gap-1" aria-hidden="true">
                             <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-primary rounded-full" />
                             <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-primary rounded-full" />
                             <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-primary rounded-full" />
                           </div>
                           <span className="text-muted-foreground text-xs font-medium italic">Finding movies...</span>
                        </div>
                      </motion.div>
                    )}
                    <div ref={messagesEndRef} className="h-2" aria-hidden="true" />
                  </div>
                </ScrollArea>
              </CardContent>

              <CardFooter className="p-3 border-t bg-background shrink-0">
                <form 
                  onSubmit={handleSendMessage} 
                  className="flex w-full gap-2 relative"
                >
                  <label htmlFor="bot-input" className="sr-only">Type your movie request</label>
                  <Input
                    id="bot-input"
                    placeholder="Ask for recommendations..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 h-9 rounded-2xl bg-muted/30 border-primary/10 focus-visible:ring-primary/20 pl-4 transition-all text-xs"
                    disabled={isLoading}
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    className={cn(
                      "rounded-xl h-9 w-9 shadow-lg transition-all duration-300",
                      isLoading || !input.trim() ? "opacity-50" : "hover:scale-105 active:scale-95"
                    )} 
                    disabled={isLoading || !input.trim()}
                    aria-label="Send message"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </form>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button Container */}
      <div className="flex items-center gap-4 pointer-events-none">
        {/* Hover Text Label */}
        <AnimatePresence>
          {isHovered && !isOpen && (
            <motion.div
              initial={{ opacity: 0, x: 20, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: 20, filter: "blur(4px)" }}
              className="bg-background/80 backdrop-blur-md border border-primary/20 px-4 py-2 rounded-2xl shadow-xl pointer-events-auto shrink-0 hidden sm:block"
              aria-hidden="true"
            >
              <p className="text-xs font-bold text-primary whitespace-nowrap">
                Your Movie Assistant
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Button */}
        <motion.div
          className="pointer-events-auto relative"
          initial={false}
          animate={isOpen ? { rotate: 90, scale: 0.9 } : { rotate: 0, scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={() => setIsHovered(false)}
        >
          <Button
            size="icon"
            className={cn(
              "w-16 h-16 rounded-full transition-all duration-500 relative group overflow-visible p-0 bg-primary hover:bg-primary/95 shadow-[0_10px_40px_-5px_rgba(var(--primary),0.3)] ring-2 ring-white/20",
              isOpen ? "bg-destructive hover:bg-destructive/90" : "bg-primary hover:bg-primary/95 shadow-primary/30"
            )}
            onClick={() => {
              setIsOpen(!isOpen);
              setShowTooltip(false);
              setHasInteracted(true);
            }}
            aria-label={isOpen ? "Close movie assistant" : "Open movie assistant for recommendations"}
            aria-expanded={isOpen}
          >
            {/* Background Glow on Hover - keep for extra punch */}
            <AnimatePresence>
              {isHovered && !isOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1.3 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute inset-0 bg-primary/30 rounded-full blur-2xl"
                  aria-hidden="true"
                />
              )}
            </AnimatePresence>

            {/* Pulse effect */}
            {!isOpen && (
              <motion.div
                className="absolute inset-0 bg-primary-foreground/30 rounded-full"
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 2 }}
                aria-hidden="true"
              />
            )}

            <div className="relative z-10 flex items-center justify-center w-full h-full">
              {isOpen ? (
                <X className="w-6 h-6 text-primary-foreground" aria-hidden="true" />
              ) : (
                <motion.div 
                  className="relative w-10 h-10"
                  animate={{ 
                    y: [0, -4, 0],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 3,
                    ease: "easeInOut"
                  }}
                  aria-hidden="true"
                >
                  <div className="relative w-10 h-10 flex items-center justify-center">
                    <div className="w-9 h-9 rounded-full bg-primary-foreground/10 flex items-center justify-center">
                      <Bot className="w-6 h-6 text-primary-foreground shadow-lg" />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
            
            {/* Subtle Shine */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" aria-hidden="true" />
          </Button>
        </motion.div>
      </div>
    </aside>
  );
}

