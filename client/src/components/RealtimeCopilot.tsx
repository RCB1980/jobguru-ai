import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Lightbulb, Mic, MicOff, Brain, AlertCircle, CheckCircle, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { handle401Error } from "@/lib/unauthorizedHandler";

interface CopilotSuggestion {
  id: string;
  question: string;
  suggestion: string;
  timestamp: Date;
}

export function RealtimeCopilot() {
  const [isListening, setIsListening] = useState(false);
  const [targetRole, setTargetRole] = useState("");
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");
  const [suggestions, setSuggestions] = useState<CopilotSuggestion[]>([]);
  const [recognitionSupported, setRecognitionSupported] = useState(true);
  
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastTranscriptRef = useRef<string>("");
  const isListeningRef = useRef<boolean>(false);
  const restartTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isRestartingRef = useRef<boolean>(false);
  
  const { toast } = useToast();

  // Check for browser support
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setRecognitionSupported(false);
      toast({
        title: "Navegador Não Suportado",
        description: "Seu navegador não suporta reconhecimento de voz. Use Chrome ou Edge.",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Mutation for getting AI suggestions
  const suggestionMutation = useMutation({
    mutationFn: async (data: { question: string; targetRole: string }) => {
      const response = await apiRequest("POST", "/api/copilot-suggestion", data);
      return await response.json();
    },
    onSuccess: (data, variables) => {
      const newSuggestion: CopilotSuggestion = {
        id: Date.now().toString(),
        question: variables.question,
        suggestion: data.suggestion,
        timestamp: new Date(),
      };
      setSuggestions(prev => [...prev, newSuggestion]);
      
      toast({
        title: "Nova Sugestão!",
        description: "Confira a sugestão de resposta abaixo",
      });
    },
    onError: (error: any) => {
      if (handle401Error(error, toast)) return;
      console.error('[Copilot] Error getting suggestion:', error);
    },
  });

  // Centralized restart logic to prevent race conditions
  const scheduleRestart = () => {
    // Don't schedule if already restarting
    if (isRestartingRef.current) {
      console.log('[Copilot] Restart already in progress, skipping');
      return;
    }

    // Clear any pending restart to prevent duplicates
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }

    // Mark as restarting
    isRestartingRef.current = true;

    // Schedule restart after a delay
    restartTimeoutRef.current = setTimeout(() => {
      restartTimeoutRef.current = null;
      
      if (!isListeningRef.current || !recognitionRef.current) {
        isRestartingRef.current = false;
        return;
      }

      try {
        // Stop current recognition (don't use abort to avoid triggering onend)
        recognitionRef.current.stop();
        console.log('[Copilot] Recognition stopped, will restart');
      } catch (stopError) {
        // Ignore stop errors
      }

      // Wait for stop to complete before starting
      setTimeout(() => {
        if (!isListeningRef.current || !recognitionRef.current) {
          isRestartingRef.current = false;
          return;
        }

        try {
          recognitionRef.current.start();
          console.log('[Copilot] Recognition restarted successfully');
        } catch (startError) {
          console.error('[Copilot] Error starting recognition:', startError);
        } finally {
          isRestartingRef.current = false;
        }
      }, 300);
    }, 100);
  };

  // Initialize speech recognition
  const initializeSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'pt-BR';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      // Update current transcript
      setCurrentTranscript(finalTranscript + interimTranscript);

      // If we have a final transcript, process it
      if (finalTranscript) {
        handleFinalTranscript(finalTranscript.trim());
      }

      // Reset silence timer
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }

      // Set new silence timer (2 seconds of silence = question complete)
      silenceTimerRef.current = setTimeout(() => {
        const fullTranscript = (finalTranscript + interimTranscript).trim();
        if (fullTranscript && fullTranscript !== lastTranscriptRef.current) {
          handleQuestionComplete(fullTranscript);
        }
      }, 2000);
    };

    recognition.onerror = (event: any) => {
      console.log('[Copilot] Speech recognition error:', event.error);
      // Don't restart on 'no-speech' - it's normal when there's silence
      // The continuous flag handles this automatically
      if (event.error !== 'no-speech') {
        console.error('[Copilot] Unexpected recognition error:', event.error);
      }
    };

    recognition.onend = () => {
      console.log('[Copilot] Recognition ended, isListening:', isListeningRef.current);
      // Only restart if we're supposed to be listening
      if (isListeningRef.current) {
        scheduleRestart();
      }
    };

    recognitionRef.current = recognition;
  };

  const handleFinalTranscript = (transcript: string) => {
    console.log('[Copilot] Final transcript:', transcript);
  };

  const handleQuestionComplete = (question: string) => {
    console.log('[Copilot] Question complete:', question);
    lastTranscriptRef.current = question;

    // Check if it looks like a question
    if (question.length > 10) {
      suggestionMutation.mutate({ question, targetRole });
    }
  };

  const startListening = () => {
    if (!targetRole.trim()) {
      toast({
        title: "Cargo Obrigatório",
        description: "Informe o cargo da entrevista antes de iniciar.",
        variant: "destructive",
      });
      return;
    }

    if (!recognitionRef.current) {
      initializeSpeechRecognition();
    }

    try {
      isListeningRef.current = true;
      setIsListening(true);
      setIsSessionActive(true);
      recognitionRef.current?.start();
      
      toast({
        title: "Copiloto Ativado!",
        description: "Escutando a entrevista... As sugestões aparecerão automaticamente.",
      });
    } catch (error) {
      console.error('[Copilot] Error starting recognition:', error);
      isListeningRef.current = false;
      setIsListening(false);
      toast({
        title: "Erro ao Iniciar",
        description: "Não foi possível iniciar o reconhecimento de voz.",
        variant: "destructive",
      });
    }
  };

  const stopListening = () => {
    isListeningRef.current = false;
    setIsListening(false);
    recognitionRef.current?.stop();
    
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    
    toast({
      title: "Copiloto Pausado",
      description: "O reconhecimento de voz foi pausado.",
    });
  };

  const endSession = () => {
    isListeningRef.current = false;
    setIsListening(false);
    setIsSessionActive(false);
    recognitionRef.current?.stop();
    setCurrentTranscript("");
    lastTranscriptRef.current = "";
    
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    
    toast({
      title: "Sessão Encerrada",
      description: `Foram geradas ${suggestions.length} sugestões durante a entrevista.`,
    });
  };

  const clearSuggestions = () => {
    setSuggestions([]);
    setCurrentTranscript("");
    lastTranscriptRef.current = "";
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      recognitionRef.current?.stop();
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
    };
  }, []);

  if (!recognitionSupported) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="border-2 border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              Navegador Não Suportado
            </CardTitle>
            <CardDescription>
              O reconhecimento de voz não está disponível no seu navegador
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Para usar o Copiloto em Tempo Real, você precisa usar um navegador compatível como:
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>Google Chrome (Desktop)</li>
              <li>Microsoft Edge (Desktop)</li>
              <li>Safari (macOS)</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Card */}
      <Card className="border-2 border-dashed border-chart-3/30 bg-gradient-to-br from-card/50 to-chart-3/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-chart-3" />
            Copiloto em Tempo Real
          </CardTitle>
          <CardDescription>
            Assistente IA que escuta a entrevista e sugere respostas instantaneamente (invisível ao entrevistador)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Target Role Input */}
          <div className="space-y-2">
            <Label htmlFor="copilot-role">Cargo da Entrevista</Label>
            <Input
              id="copilot-role"
              placeholder="Ex: Desenvolvedor Full Stack Senior"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              disabled={isSessionActive}
              data-testid="input-copilot-role"
            />
          </div>

          {/* Control Buttons */}
          <div className="flex flex-wrap gap-3">
            {!isSessionActive ? (
              <Button
                onClick={startListening}
                className="bg-gradient-to-r from-chart-3 to-accent hover:opacity-90 transition-opacity dark:from-purple-500 dark:via-pink-500 dark:to-orange-500 dark:hover:from-purple-600 dark:hover:via-pink-600 dark:hover:to-orange-600 dark:text-white"
                data-testid="button-start-copilot"
              >
                <Mic className="w-4 h-4 mr-2" />
                Iniciar Sessão
              </Button>
            ) : (
              <>
                {isListening ? (
                  <Button
                    onClick={stopListening}
                    variant="outline"
                    className="border-chart-3"
                    data-testid="button-pause-copilot"
                  >
                    <MicOff className="w-4 h-4 mr-2" />
                    Pausar
                  </Button>
                ) : (
                  <Button
                    onClick={startListening}
                    className="bg-gradient-to-r from-chart-3 to-accent dark:from-purple-500 dark:via-pink-500 dark:to-orange-500 dark:hover:from-purple-600 dark:hover:via-pink-600 dark:hover:to-orange-600 dark:text-white"
                    data-testid="button-resume-copilot"
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Retomar
                  </Button>
                )}
                
                <Button
                  onClick={endSession}
                  variant="destructive"
                  data-testid="button-end-copilot"
                >
                  Encerrar Sessão
                </Button>

                {suggestions.length > 0 && (
                  <Button
                    onClick={clearSuggestions}
                    variant="outline"
                    data-testid="button-clear-suggestions"
                  >
                    Limpar Sugestões
                  </Button>
                )}
              </>
            )}
          </div>

          {/* Status Indicators */}
          {isSessionActive && (
            <div className="flex items-center gap-4 pt-2">
              <Badge variant={isListening ? "default" : "secondary"} className="gap-1">
                {isListening ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    Escutando
                  </>
                ) : (
                  <>
                    <MicOff className="w-3 h-3" />
                    Pausado
                  </>
                )}
              </Badge>
              
              <Badge variant="outline" className="gap-1">
                <Brain className="w-3 h-3" />
                {suggestions.length} sugestão{suggestions.length !== 1 ? 'ões' : ''}
              </Badge>
            </div>
          )}

          {/* Live Transcript */}
          {isSessionActive && currentTranscript && (
            <div className="mt-4 p-3 bg-muted/50 rounded-md border border-border">
              <p className="text-xs text-muted-foreground mb-1">Transcrição em tempo real:</p>
              <p className="text-sm">{currentTranscript}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Suggestions List */}
      {suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-chart-3" />
              Sugestões de Resposta
            </CardTitle>
            <CardDescription>
              A IA gerou estas sugestões baseadas nas perguntas detectadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px] pr-4">
              <div className="space-y-4">
                {suggestions.slice().reverse().map((suggestion) => (
                  <div
                    key={suggestion.id}
                    className="p-4 rounded-lg border border-chart-3/20 bg-gradient-to-br from-chart-3/5 to-transparent hover-elevate"
                    data-testid={`suggestion-${suggestion.id}`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-8 h-8 rounded-full bg-chart-3/20 flex items-center justify-center flex-shrink-0">
                        <Lightbulb className="w-4 h-4 text-chart-3" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-muted-foreground mb-1">
                          Pergunta detectada:
                        </p>
                        <p className="text-sm mb-3 italic">"{suggestion.question}"</p>
                        
                        <div className="flex items-start gap-2 p-3 bg-card rounded-md border border-primary/20">
                          <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs font-medium text-primary mb-1">Sugestão de Resposta:</p>
                            <p className="text-sm">{suggestion.suggestion}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-xs text-muted-foreground text-right">
                      {suggestion.timestamp.toLocaleTimeString('pt-BR')}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Help Card */}
      {!isSessionActive && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Como Usar o Copiloto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">1</span>
              </div>
              <p>Informe o cargo da entrevista e clique em "Iniciar Sessão"</p>
            </div>
            
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">2</span>
              </div>
              <p>Permita o acesso ao microfone quando solicitado pelo navegador</p>
            </div>
            
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">3</span>
              </div>
              <p>Durante a entrevista online, deixe esta aba aberta em segundo plano</p>
            </div>
            
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">4</span>
              </div>
              <p>A IA detectará as perguntas do entrevistador e gerará sugestões automaticamente</p>
            </div>
            
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">5</span>
              </div>
              <p>Consulte as sugestões SOMENTE na sua tela - elas são invisíveis ao entrevistador</p>
            </div>

            <div className="mt-4 p-3 bg-muted/50 rounded-md border border-border">
              <p className="text-xs font-medium mb-1">Dica Importante:</p>
              <p className="text-xs">
                Posicione sua janela da entrevista (Zoom, Meet, Teams) ao lado desta aba para visualizar as sugestões facilmente enquanto conversa com o entrevistador.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
