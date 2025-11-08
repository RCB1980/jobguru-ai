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
import { Upload, Sparkles, TrendingUp, Target, ImageIcon, X, FileText } from "lucide-react";
import type { GapAnalysisRequest, GapAnalysisResponse } from "@shared/schema";

export function GapAnalysis() {
  const [cvText, setCvText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [cvImage, setCvImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isExtractingText, setIsExtractingText] = useState(false);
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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log('[GapAnalysis] handleImageUpload - file:', file?.name, file?.type, file?.size);
    
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      console.error('[GapAnalysis] Invalid file type:', file.type);
      toast({
        title: "Arquivo Inválido",
        description: "Por favor, selecione apenas arquivos de imagem (JPG, PNG, etc).",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      console.error('[GapAnalysis] File too large:', file.size);
      toast({
        title: "Arquivo Muito Grande",
        description: "O tamanho máximo é 10MB.",
        variant: "destructive",
      });
      return;
    }

    setCvImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
      console.log('[GapAnalysis] Image preview set');
    };
    reader.readAsDataURL(file);

    setIsExtractingText(true);
    console.log('[GapAnalysis] Starting OCR extraction...');
    
    try {
      const base64 = await fileToBase64(file);
      console.log('[GapAnalysis] Base64 conversion done, length:', base64.length, 'MIME type:', file.type);
      
      const response = await apiRequest("POST", "/api/extract-cv-text", { 
        imageData: base64,
        mimeType: file.type
      });
      console.log('[GapAnalysis] API response status:', response.status);
      
      const data = await response.json();
      console.log('[GapAnalysis] Response data:', data);
      
      if (data.text) {
        setCvText(data.text);
        console.log('[GapAnalysis] Text extracted successfully, length:', data.text.length);
        toast({
          title: "Texto Extraído!",
          description: "O texto foi extraído da imagem com sucesso. Você pode editá-lo se necessário.",
        });
      } else if (data.error) {
        console.error('[GapAnalysis] Server returned error:', data.error);
        toast({
          title: "Erro na Extração",
          description: data.error,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('[GapAnalysis] OCR extraction error:', error);
      if (handle401Error(error, toast)) return;
      
      toast({
        title: "Erro na Extração",
        description: error.message || "Não foi possível extrair o texto. Você pode digitar manualmente.",
        variant: "destructive",
      });
    } finally {
      setIsExtractingText(false);
      console.log('[GapAnalysis] OCR extraction finished');
    }
  };

  const removeImage = () => {
    setCvImage(null);
    setImagePreview(null);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
    });
  };

  const handleAnalyze = () => {
    if (cvText.length < 50) {
      toast({
        title: "CV Muito Curto",
        description: "Por favor, insira pelo menos 50 caracteres do seu CV ou faça upload de uma imagem.",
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
            {/* Image Upload Section */}
            <div className="space-y-3">
              <Label>Upload do CV (Imagem)</Label>
              <div className="flex flex-col gap-4">
                {!imagePreview ? (
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="cv-image-upload"
                      data-testid="input-cv-image"
                      disabled={isExtractingText}
                    />
                    <label
                      htmlFor="cv-image-upload"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-md border-primary/30 hover:border-primary/50 cursor-pointer transition-colors bg-card/50 hover-elevate"
                    >
                      <ImageIcon className="w-8 h-8 text-primary mb-2" />
                      <p className="text-sm font-medium text-foreground">
                        Clique para fazer upload da imagem do CV
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        JPG, PNG, WEBP (máx. 10MB)
                      </p>
                    </label>
                  </div>
                ) : (
                  <div className="relative border-2 border-primary/30 rounded-md overflow-hidden">
                    <img
                      src={imagePreview}
                      alt="Preview do CV"
                      className="w-full h-48 object-contain bg-muted"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={removeImage}
                      data-testid="button-remove-image"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
                {isExtractingText && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Extraindo texto da imagem...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Text Input Section */}
            <div className="space-y-2">
              <Label htmlFor="cv-text" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Texto do CV
              </Label>
              <Textarea
                id="cv-text"
                placeholder="Cole o texto do seu CV aqui ou faça upload de uma imagem acima..."
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
                className="min-h-48 resize-none"
                data-testid="input-cv-text"
                disabled={isExtractingText}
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
              disabled={
                mutation.isPending || 
                isExtractingText || 
                cvText.length < 50 || 
                !targetRole.trim()
              }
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
                setCvImage(null);
                setImagePreview(null);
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
