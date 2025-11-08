import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { handle401Error } from "@/lib/unauthorizedHandler";
import { Lightbulb, Sparkles, CheckCircle, AlertCircle } from "lucide-react";
import type { RealtimeFeedbackRequest, RealtimeFeedbackResponse } from "@shared/schema";

export function RealtimeCopilot() {
  const [lastQuestion, setLastQuestion] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const { toast } = useToast();

  const mutation = useMutation<RealtimeFeedbackResponse, Error, RealtimeFeedbackRequest>({
    mutationFn: async (data) => {
      const response = await apiRequest("POST", "/api/realtime-feedback", data);
      const json = await response.json();
      return json;
    },
    onError: (error) => {
      if (handle401Error(error, toast)) return;
      
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGetFeedback = () => {
    if (!lastQuestion.trim() || userAnswer.length < 10) {
      toast({
        title: "Dados Incompletos",
        description: "Preencha a pergunta e forneça uma resposta com pelo menos 10 caracteres.",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({ lastQuestion, userAnswer });
  };

  const handleReset = () => {
    setLastQuestion("");
    setUserAnswer("");
    mutation.reset();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="border-2 border-dashed border-chart-3/30 bg-gradient-to-br from-card/50 to-chart-3/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-chart-3" />
            Copiloto em Tempo Real
          </CardTitle>
          <CardDescription>
            Receba feedback instantâneo sobre suas respostas (máx 20 palavras)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="copilot-question">Última Pergunta da Entrevista</Label>
            <Textarea
              id="copilot-question"
              placeholder="Ex: Conte sobre um projeto desafiador que você liderou"
              value={lastQuestion}
              onChange={(e) => setLastQuestion(e.target.value)}
              className="min-h-24 resize-none"
              data-testid="input-copilot-question"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="copilot-answer">Sua Resposta</Label>
            <Textarea
              id="copilot-answer"
              placeholder="Escreva sua resposta aqui..."
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              className="min-h-32 resize-none"
              data-testid="input-copilot-answer"
            />
            <p className="text-sm text-muted-foreground">
              {userAnswer.length} caracteres (mínimo 10)
            </p>
          </div>

          <Button
            onClick={handleGetFeedback}
            disabled={mutation.isPending}
            className="w-full bg-gradient-to-r from-chart-3 to-primary hover:opacity-90 transition-opacity"
            size="lg"
            data-testid="button-get-feedback"
          >
            {mutation.isPending ? (
              <>
                <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                Analisando...
              </>
            ) : (
              <>
                <Lightbulb className="w-5 h-5 mr-2" />
                Obter Feedback Instantâneo
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {mutation.data && (
        <Card className={`animate-in slide-in-from-bottom duration-500 border-2 ${
          mutation.data.isGood 
            ? "border-green-500/30 bg-gradient-to-br from-green-500/10 to-card" 
            : "border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-card"
        }`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                {mutation.data.isGood ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span>Resposta Excelente!</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                    <span>Dica de Melhoria</span>
                  </>
                )}
              </CardTitle>
              <Badge 
                variant="outline" 
                className={mutation.data.isGood ? "bg-green-500/10" : "bg-amber-500/10"}
              >
                {mutation.data.feedbackType === "ok" ? "OK" : "Aprimorar"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium leading-relaxed">
              {mutation.data.feedback}
            </p>
            <div className="mt-6">
              <Button 
                variant="outline" 
                onClick={handleReset}
                data-testid="button-reset-copilot"
              >
                Nova Análise
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
