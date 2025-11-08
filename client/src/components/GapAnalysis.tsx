import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { handle401Error } from "@/lib/unauthorizedHandler";
import { Upload, Sparkles, TrendingUp, Target } from "lucide-react";
import type { GapAnalysisRequest, GapAnalysisResponse } from "@shared/schema";

export function GapAnalysis() {
  const [cvText, setCvText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const { toast } = useToast();

  const mutation = useMutation<GapAnalysisResponse, Error, GapAnalysisRequest>({
    mutationFn: async (data) => {
      try {
        const response = await apiRequest("POST", "/api/gap-analysis", data);
        const json = await response.json();
        return json;
      } catch (error: any) {
        throw new Error(error.message || "Erro ao processar análise. Tente novamente.");
      }
    },
    onSuccess: () => {
      toast({
        title: "Análise Concluída!",
        description: "Sua análise de lacunas foi processada com sucesso.",
      });
    },
    onError: (error) => {
      if (handle401Error(error, toast)) return;
      
      toast({
        title: "Erro na Análise",
        description: error.message || "Ocorreu um erro ao processar sua solicitação.",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    if (cvText.length < 50) {
      toast({
        title: "CV Muito Curto",
        description: "Por favor, insira pelo menos 50 caracteres do seu CV.",
        variant: "destructive",
      });
      return;
    }
    if (!targetRole) {
      toast({
        title: "Cargo Obrigatório",
        description: "Por favor, insira o cargo alvo.",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({ cvText, targetRole });
  };

  return (
    <div className="space-y-8">
      {/* Upload Section */}
      {!mutation.data && (
        <Card className="border-2 border-dashed border-primary/30 bg-gradient-to-br from-card/50 to-primary/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              Análise de Lacunas de Habilidades
            </CardTitle>
            <CardDescription>
              Cole seu CV e o cargo desejado para uma análise detalhada
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="cv-text">Seu CV</Label>
              <Textarea
                id="cv-text"
                placeholder="Cole o texto do seu CV aqui..."
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
                className="min-h-48 resize-none"
                data-testid="input-cv-text"
              />
              <p className="text-sm text-muted-foreground">
                {cvText.length} caracteres (mínimo 50)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target-role">Cargo Alvo</Label>
              <Input
                id="target-role"
                placeholder="Ex: Gestor de Produto em IA"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                data-testid="input-target-role"
              />
            </div>

            <Button
              onClick={handleAnalyze}
              disabled={mutation.isPending}
              className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
              size="lg"
              data-testid="button-analyze"
            >
              {mutation.isPending ? (
                <>
                  <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                  Analisando com IA...
                </>
              ) : (
                <>
                  <Target className="w-5 h-5 mr-2" />
                  Analisar Lacunas
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {mutation.data && (
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Summary Card */}
          <Card className="border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-accent/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Resumo da Análise
              </CardTitle>
              <CardDescription>Cargo: {mutation.data?.targetRole || "Não especificado"}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/90 leading-relaxed">{mutation.data?.summary || "Análise em andamento..."}</p>
            </CardContent>
          </Card>

          {/* Skills Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hard Skills */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-primary to-accent rounded-full" />
                Hard Skills
              </h3>
              <div className="space-y-4">
                {(mutation.data?.hardSkills || []).map((skill, index) => (
                  <Card key={index} className="overflow-hidden hover-elevate transition-transform">
                    <CardContent className="p-6 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-lg">{skill.skillName}</h4>
                        <Badge variant="outline" className="bg-primary/10">
                          Nível {skill.gapLevel}
                        </Badge>
                      </div>
                      <Progress value={skill.gapLevel * 20} className="h-2" />
                      <p className="text-sm text-muted-foreground">{skill.description}</p>
                      <div className="pt-2 border-t border-border">
                        <p className="text-sm font-medium text-primary">Ação Recomendada:</p>
                        <p className="text-sm text-foreground/80 mt-1">{skill.recommendedAction}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Soft Skills */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-accent to-chart-3 rounded-full" />
                Soft Skills
              </h3>
              <div className="space-y-4">
                {(mutation.data?.softSkills || []).map((skill, index) => (
                  <Card key={index} className="overflow-hidden hover-elevate transition-transform">
                    <CardContent className="p-6 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-lg">{skill.skillName}</h4>
                        <Badge variant="outline" className="bg-accent/10">
                          Nível {skill.gapLevel}
                        </Badge>
                      </div>
                      <Progress value={skill.gapLevel * 20} className="h-2" />
                      <p className="text-sm text-muted-foreground">{skill.description}</p>
                      <div className="pt-2 border-t border-border">
                        <p className="text-sm font-medium text-accent">Ação Recomendada:</p>
                        <p className="text-sm text-foreground/80 mt-1">{skill.recommendedAction}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Reset Button */}
          <div className="flex justify-center pt-4">
            <Button
              variant="outline"
              onClick={() => {
                mutation.reset();
                setCvText("");
                setTargetRole("");
              }}
              data-testid="button-new-analysis"
            >
              Nova Análise
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
