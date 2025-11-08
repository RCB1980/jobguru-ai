import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { handle401Error } from "@/lib/unauthorizedHandler";
import { MessageSquare, Send, Sparkles, ListOrdered } from "lucide-react";
import type { SimulateInterviewRequest, SimulateInterviewResponse, InterviewHistoryItem } from "@shared/schema";

export function InterviewSimulator() {
  const [role, setRole] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [history, setHistory] = useState<InterviewHistoryItem[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const { toast } = useToast();

  const mutation = useMutation<SimulateInterviewResponse, Error, SimulateInterviewRequest>({
    mutationFn: async (data) => {
      console.log("[InterviewSimulator] Sending request:", data);
      const response = await apiRequest("POST", "/api/simulate-interview", data);
      const json = await response.json();
      console.log("[InterviewSimulator] Received response:", json);
      return json;
    },
    onSuccess: (data) => {
      console.log("[InterviewSimulator] onSuccess called with:", data);
      console.log("[InterviewSimulator] Setting question:", data?.question);
      setCurrentQuestion(data?.question || null);
      setQuestionNumber(data?.questionNumber || 1);
      toast({
        title: "Pergunta Gerada!",
        description: "Nova pergunta de entrevista disponível.",
      });
    },
    onError: (error) => {
      console.error("[InterviewSimulator] Error:", error);
      if (handle401Error(error, toast)) return;
      
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStart = () => {
    if (!role) {
      toast({
        title: "Cargo Obrigatório",
        description: "Por favor, insira o cargo para a simulação.",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({ role, history: [] });
  };

  const handleSubmitAnswer = () => {
    if (!currentAnswer.trim()) {
      toast({
        title: "Resposta Vazia",
        description: "Por favor, escreva sua resposta.",
        variant: "destructive",
      });
      return;
    }

    const newHistoryItem: InterviewHistoryItem = {
      question: currentQuestion!,
      answer: currentAnswer,
      timestamp: new Date().toISOString(),
    };

    const newHistory = [...history, newHistoryItem];
    setHistory(newHistory);
    setCurrentAnswer("");
    mutation.mutate({ role, history: newHistory });
  };

  const handleReset = () => {
    setRole("");
    setCurrentAnswer("");
    setHistory([]);
    setCurrentQuestion(null);
    setQuestionNumber(0);
    mutation.reset();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
      {/* History Panel */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="sticky top-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-primary" />
              Histórico da Entrevista
            </CardTitle>
            <CardDescription>
              {history.length === 0 ? "Nenhuma pergunta ainda" : `${history.length} pergunta(s)`}
            </CardDescription>
          </CardHeader>
          <CardContent className="max-h-[600px] overflow-y-auto space-y-3">
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                As perguntas e respostas aparecerão aqui
              </p>
            ) : (
              history.map((item, index) => (
                <div key={index} className="space-y-2 pb-3 border-b border-border last:border-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-primary/10">
                      Q{index + 1}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm font-medium">{item.question}</p>
                  <p className="text-sm text-muted-foreground italic">"{item.answer}"</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Main Panel */}
      <div className="lg:col-span-3 space-y-6">
        {!currentQuestion && history.length === 0 && (
          <Card className="border-2 border-dashed border-accent/30 bg-gradient-to-br from-card/50 to-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-accent" />
                Simulador de Entrevista
              </CardTitle>
              <CardDescription>
                Pratique para sua próxima entrevista com IA
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="interview-role">Cargo da Entrevista</Label>
                <Input
                  id="interview-role"
                  placeholder="Ex: Desenvolvedor Full Stack"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  data-testid="input-interview-role"
                />
              </div>
              <Button
                onClick={handleStart}
                disabled={mutation.isPending}
                className="w-full bg-gradient-to-r from-accent to-chart-3 hover:opacity-90 transition-opacity"
                size="lg"
                data-testid="button-start-interview"
              >
                {mutation.isPending ? (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                    Gerando Pergunta...
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-5 h-5 mr-2" />
                    Iniciar Entrevista
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {currentQuestion && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Current Question */}
            <Card className="border border-accent/30 bg-gradient-to-br from-accent/10 via-card to-chart-3/10">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Badge className="bg-gradient-to-r from-accent to-chart-3">
                      Pergunta {questionNumber}
                    </Badge>
                  </CardTitle>
                  <span className="text-sm text-muted-foreground">Cargo: {role}</span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-medium leading-relaxed">{currentQuestion}</p>
              </CardContent>
            </Card>

            {/* Answer Input */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Sua Resposta</CardTitle>
                <CardDescription>
                  Use o método STAR para estruturar sua resposta
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Escreva sua resposta aqui..."
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  className="min-h-40 resize-none"
                  data-testid="input-interview-answer"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={mutation.isPending}
                    className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
                    data-testid="button-submit-answer"
                  >
                    {mutation.isPending ? (
                      <>
                        <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                        Próxima Pergunta...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Enviar & Próxima Pergunta
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleReset} data-testid="button-reset-interview">
                    Reiniciar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
