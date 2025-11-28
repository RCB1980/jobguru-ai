import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { handle401Error } from "@/lib/unauthorizedHandler";
import { MessageSquare, Send, Sparkles, ListOrdered, Wand2, Info } from "lucide-react";
import type { SimulateInterviewRequest, SimulateInterviewResponse, InterviewHistoryItem, AnswerSuggestionRequest, AnswerSuggestionResponse } from "@shared/schema";

export function InterviewSimulator() {
  const { t, i18n } = useTranslation();
  const [role, setRole] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [history, setHistory] = useState<InterviewHistoryItem[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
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
      setAiSuggestion(null); // Clear suggestion when new question arrives
      toast({
        title: t("interview.question", { number: data?.questionNumber || 1 }),
        description: t("interview.nextQuestion"),
      });
    },
    onError: (error) => {
      console.error("[InterviewSimulator] Error:", error);
      if (handle401Error(error, toast)) return;
      
      toast({
        title: t("common.error"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const suggestionMutation = useMutation<AnswerSuggestionResponse, Error, AnswerSuggestionRequest>({
    mutationFn: async (data) => {
      console.log("[InterviewSimulator] Requesting answer suggestion:", data);
      const response = await apiRequest("POST", "/api/interview/suggest-answer", data);
      const json = await response.json();
      console.log("[InterviewSimulator] Suggestion received:", json);
      return json;
    },
    onSuccess: (data) => {
      setAiSuggestion(data.suggestion);
      toast({
        title: t("interview.suggestionTitle"),
        description: t("interview.suggestionDescription"),
      });
    },
    onError: (error) => {
      console.error("[InterviewSimulator] Suggestion error:", error);
      if (handle401Error(error, toast)) return;
      
      toast({
        title: t("common.error"),
        description: t("interview.suggestionError"),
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
    setAiSuggestion(null);
    mutation.reset();
    suggestionMutation.reset();
  };

  const handleGetSuggestion = () => {
    if (!currentQuestion || !role) {
      toast({
        title: t("common.error"),
        description: t("interview.suggestionError"),
        variant: "destructive",
      });
      return;
    }

    suggestionMutation.mutate({
      question: currentQuestion,
      role,
      language: i18n.language,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
      {/* History Panel */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="sticky top-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-primary" />
              {t("interview.history.title")}
            </CardTitle>
            <CardDescription>
              {history.length === 0 ? t("interview.history.noHistory") : t("interview.history.questions", { count: history.length })}
            </CardDescription>
          </CardHeader>
          <CardContent className="max-h-[600px] overflow-y-auto space-y-3">
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                {t("interview.history.noHistory")}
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
                {t("interview.title")}
              </CardTitle>
              <CardDescription>
                {t("interview.startTitle")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="interview-role">{t("interview.position")}</Label>
                <Input
                  id="interview-role"
                  placeholder={t("interview.positionPlaceholder")}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  data-testid="input-interview-role"
                />
              </div>
              <Button
                onClick={handleStart}
                disabled={mutation.isPending}
                className="w-full bg-gradient-to-r from-accent to-chart-3 hover:opacity-90 transition-opacity dark:from-purple-500 dark:via-pink-500 dark:to-orange-500 dark:hover:from-purple-600 dark:hover:via-pink-600 dark:hover:to-orange-600 dark:text-white"
                size="lg"
                data-testid="button-start-interview"
              >
                {mutation.isPending ? (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                    {t("interview.starting")}
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-5 h-5 mr-2" />
                    {t("interview.startButton")}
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
                      {t("interview.question", { number: questionNumber })}
                    </Badge>
                  </CardTitle>
                  <span className="text-sm text-muted-foreground">{t("interview.position")}: {role}</span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-medium leading-relaxed">{currentQuestion}</p>
              </CardContent>
            </Card>

            {/* Answer Input */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t("interview.yourAnswer")}</CardTitle>
                <CardDescription>
                  {t("interview.answerPlaceholder")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder={t("interview.answerPlaceholder")}
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  className="min-h-40 resize-none"
                  data-testid="input-interview-answer"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleGetSuggestion}
                    disabled={suggestionMutation.isPending}
                    variant="outline"
                    className="border-accent/50 hover:bg-accent/10"
                    data-testid="button-get-suggestion"
                  >
                    {suggestionMutation.isPending ? (
                      <>
                        <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                        {t("interview.generatingSuggestion")}
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4 mr-2" />
                        {t("interview.getSuggestion")}
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={mutation.isPending}
                    className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
                    data-testid="button-submit-answer"
                  >
                    {mutation.isPending ? (
                      <>
                        <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                        {t("interview.submitting")}
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        {t("interview.submitAnswer")}
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleReset} data-testid="button-reset-interview">
                    {t("interview.endInterview")}
                  </Button>
                </div>

                {/* AI Suggestion Card */}
                {aiSuggestion && (
                  <Card className="bg-accent/5 border-accent/30 animate-in fade-in duration-300">
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Info className="w-4 h-4 text-accent" />
                        {t("interview.suggestionTitle")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {aiSuggestion}
                      </p>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
