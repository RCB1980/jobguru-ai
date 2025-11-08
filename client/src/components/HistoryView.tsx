import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { handle401Error } from "@/lib/unauthorizedHandler";
import { History, Brain, MessageSquare, Calendar, Target } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { GapAnalysisResponse, Interview } from "@shared/schema";

export function HistoryView() {
  const { toast } = useToast();

  // Fetch gap analyses history
  const gapAnalysesQuery = useQuery<GapAnalysisResponse[]>({
    queryKey: ["/api/gap-analyses"],
    retry: false,
  });

  // Fetch interviews history
  const interviewsQuery = useQuery<Interview[]>({
    queryKey: ["/api/interviews"],
    retry: false,
  });

  // Handle 401 errors - only return null if the handler consumed the error
  const gapAnalysesError = gapAnalysesQuery.error;
  const interviewsError = interviewsQuery.error;

  if (gapAnalysesError && handle401Error(gapAnalysesError as Error, toast)) {
    return null;
  }
  if (interviewsError && handle401Error(interviewsError as Error, toast)) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            Seu Histórico
          </CardTitle>
          <CardDescription>
            Visualize suas análises e entrevistas anteriores
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="gap-analyses" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="gap-analyses" className="flex items-center gap-2" data-testid="tab-history-gap">
                <Brain className="w-4 h-4" />
                Análises ({gapAnalysesQuery.data?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="interviews" className="flex items-center gap-2" data-testid="tab-history-interviews">
                <MessageSquare className="w-4 h-4" />
                Entrevistas ({interviewsQuery.data?.length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="gap-analyses" className="mt-6">
              {gapAnalysesQuery.isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32 w-full" />
                  ))}
                </div>
              ) : gapAnalysesError ? (
                <div className="text-center py-12">
                  <Brain className="w-12 h-12 text-destructive mx-auto mb-4" />
                  <p className="text-destructive font-medium mb-2">Erro ao Carregar Histórico</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {(gapAnalysesError as Error).message || "Ocorreu um erro ao buscar suas análises"}
                  </p>
                  <Button
                    onClick={() => gapAnalysesQuery.refetch()}
                    variant="outline"
                    data-testid="button-retry-gap-analyses"
                  >
                    Tentar Novamente
                  </Button>
                </div>
              ) : gapAnalysesQuery.data && gapAnalysesQuery.data.length > 0 ? (
                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-4">
                    {gapAnalysesQuery.data.map((analysis) => (
                      <Card key={analysis.id} className="hover-elevate" data-testid={`card-gap-${analysis.id}`}>
                        <CardHeader>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <CardTitle className="text-lg flex items-center gap-2">
                                <Target className="w-4 h-4 text-primary" />
                                {analysis.targetRole}
                              </CardTitle>
                              {analysis.createdAt && (
                                <CardDescription className="flex items-center gap-1 mt-1">
                                  <Calendar className="w-3 h-3" />
                                  {formatDistanceToNow(new Date(analysis.createdAt), {
                                    addSuffix: true,
                                    locale: ptBR,
                                  })}
                                </CardDescription>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="secondary">
                                {analysis.hardSkills?.length || 0} Hard Skills
                              </Badge>
                              <Badge variant="secondary">
                                {analysis.softSkills?.length || 0} Soft Skills
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {analysis.summary}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-12">
                  <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Você ainda não tem análises de lacunas
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Crie sua primeira análise na aba "Análise de Lacunas"
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="interviews" className="mt-6">
              {interviewsQuery.isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32 w-full" />
                  ))}
                </div>
              ) : interviewsError ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-destructive mx-auto mb-4" />
                  <p className="text-destructive font-medium mb-2">Erro ao Carregar Histórico</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {(interviewsError as Error).message || "Ocorreu um erro ao buscar suas entrevistas"}
                  </p>
                  <Button
                    onClick={() => interviewsQuery.refetch()}
                    variant="outline"
                    data-testid="button-retry-interviews"
                  >
                    Tentar Novamente
                  </Button>
                </div>
              ) : interviewsQuery.data && interviewsQuery.data.length > 0 ? (
                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-4">
                    {interviewsQuery.data.map((interview) => {
                      const history = interview.history as any[];
                      return (
                        <Card key={interview.id} className="hover-elevate" data-testid={`card-interview-${interview.id}`}>
                          <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <CardTitle className="text-lg flex items-center gap-2">
                                  <MessageSquare className="w-4 h-4 text-accent" />
                                  {interview.role}
                                </CardTitle>
                                {interview.createdAt && (
                                  <CardDescription className="flex items-center gap-1 mt-1">
                                    <Calendar className="w-3 h-3" />
                                    {formatDistanceToNow(new Date(interview.createdAt), {
                                      addSuffix: true,
                                      locale: ptBR,
                                    })}
                                  </CardDescription>
                                )}
                              </div>
                              <Badge variant="secondary">
                                {history?.length || 0} Perguntas
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            {history && history.length > 0 && (
                              <div className="space-y-2">
                                <p className="text-sm font-medium">Última pergunta:</p>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {history[history.length - 1]?.question}
                                </p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Você ainda não tem entrevistas simuladas
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Inicie sua primeira entrevista na aba "Simulador"
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
