import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { handle401Error } from "@/lib/unauthorizedHandler";
import { Upload, Sparkles, TrendingUp, Target, ImageIcon, X, FileText, Link as LinkIcon, Info, Calendar, BookOpen, ExternalLink, AlertCircle, TrendingDown, Clock } from "lucide-react";
import type { GapAnalysisRequest, GapAnalysisResponse, LinkedInProfileData } from "@shared/schema";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function GapAnalysis() {
  const { i18n } = useTranslation();
  const [cvText, setCvText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [linkedinData, setLinkedinData] = useState<LinkedInProfileData | null>(null);
  const [cvImage, setCvImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [linkedinImage, setLinkedinImage] = useState<File | null>(null);
  const [linkedinPreview, setLinkedinPreview] = useState<string | null>(null);
  const [isExtractingText, setIsExtractingText] = useState(false);
  const [isExtractingLinkedIn, setIsExtractingLinkedIn] = useState(false);
  const { toast } = useToast();

  const mutation = useMutation<GapAnalysisResponse, Error, GapAnalysisRequest>({
    mutationFn: async (data) => {
      try {
        const dataWithLanguage = {
          ...data,
          language: i18n.language,
        };
        const response = await apiRequest("POST", "/api/gap-analysis", dataWithLanguage);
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

  const handleLinkedInImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log('[GapAnalysis] handleLinkedInImageUpload - file:', file?.name, file?.type, file?.size);
    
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

    setLinkedinImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setLinkedinPreview(reader.result as string);
      console.log('[GapAnalysis] LinkedIn preview set');
    };
    reader.readAsDataURL(file);

    setIsExtractingLinkedIn(true);
    console.log('[GapAnalysis] Starting LinkedIn OCR extraction...');
    
    try {
      const base64 = await fileToBase64(file);
      console.log('[GapAnalysis] LinkedIn Base64 conversion done, length:', base64.length);
      
      const response = await apiRequest("POST", "/api/extract-linkedin-profile", { 
        imageData: base64,
        mimeType: file.type
      });
      
      const data = await response.json();
      console.log('[GapAnalysis] LinkedIn data extracted:', data);
      
      if (data.linkedinData) {
        setLinkedinData(data.linkedinData);
        toast({
          title: "Dados do LinkedIn Extraídos!",
          description: "Os dados do seu perfil do LinkedIn foram extraídos com sucesso.",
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
      console.error('[GapAnalysis] LinkedIn extraction error:', error);
      if (handle401Error(error, toast)) return;
      
      toast({
        title: "Erro na Extração do LinkedIn",
        description: error.message || "Não foi possível extrair os dados do LinkedIn.",
        variant: "destructive",
      });
    } finally {
      setIsExtractingLinkedIn(false);
    }
  };

  const removeLinkedInImage = () => {
    setLinkedinImage(null);
    setLinkedinPreview(null);
    setLinkedinData(null);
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
    mutation.mutate({ 
      cvText, 
      targetRole,
      linkedinUrl: linkedinUrl || undefined,
      linkedinData: linkedinData || undefined,
    });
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

            {/* LinkedIn Section */}
            <div className="space-y-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-primary" />
                <Label className="text-base font-semibold">Dados do LinkedIn (Opcional)</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="text-sm">
                        Adicione dados do seu LinkedIn para uma análise mais precisa.
                        Use screenshot ou cole a URL do seu perfil.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>

              <Alert className="bg-primary/5 border-primary/20">
                <Info className="h-4 w-4 text-primary" />
                <AlertDescription className="text-sm text-muted-foreground">
                  <strong>Sobre a integração com LinkedIn:</strong> A API gratuita do LinkedIn permite apenas login básico.
                  Para análise completa, faça upload de um screenshot do seu perfil ou cole a URL.
                </AlertDescription>
              </Alert>

              {/* LinkedIn URL Input */}
              <div className="space-y-2">
                <Label htmlFor="linkedin-url">URL do Perfil do LinkedIn</Label>
                <Input
                  id="linkedin-url"
                  placeholder="https://www.linkedin.com/in/seu-perfil"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  data-testid="input-linkedin-url"
                />
              </div>

              {/* LinkedIn Screenshot Upload */}
              <div className="space-y-3">
                <Label>Upload de Screenshot do LinkedIn</Label>
                <div className="flex flex-col gap-4">
                  {!linkedinPreview ? (
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLinkedInImageUpload}
                        className="hidden"
                        id="linkedin-image-upload"
                        data-testid="input-linkedin-image"
                        disabled={isExtractingLinkedIn}
                      />
                      <label
                        htmlFor="linkedin-image-upload"
                        className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-md border-primary/30 hover:border-primary/50 cursor-pointer transition-colors bg-card/50 hover-elevate"
                      >
                        <ImageIcon className="w-7 h-7 text-primary mb-2" />
                        <p className="text-sm font-medium text-foreground">
                          Clique para fazer upload do screenshot do LinkedIn
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          JPG, PNG, WEBP (máx. 10MB)
                        </p>
                      </label>
                    </div>
                  ) : (
                    <div className="relative border-2 border-primary/30 rounded-md overflow-hidden">
                      <img
                        src={linkedinPreview}
                        alt="Preview do LinkedIn"
                        className="w-full h-40 object-contain bg-muted"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={removeLinkedInImage}
                        data-testid="button-remove-linkedin-image"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  {isExtractingLinkedIn && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Extraindo dados do LinkedIn...</span>
                    </div>
                  )}
                  {linkedinData && (
                    <div className="bg-primary/5 border border-primary/20 rounded-md p-3">
                      <p className="text-sm font-medium text-primary mb-2">Dados Extraídos:</p>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        {linkedinData.headline && <p>Headline: {linkedinData.headline}</p>}
                        {linkedinData.skills && linkedinData.skills.length > 0 && (
                          <p>Skills: {linkedinData.skills.slice(0, 5).join(", ")}...</p>
                        )}
                        {linkedinData.experience && linkedinData.experience.length > 0 && (
                          <p>Experiências: {linkedinData.experience.length} registros</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Button
              onClick={handleAnalyze}
              disabled={
                mutation.isPending || 
                isExtractingText || 
                isExtractingLinkedIn ||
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
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview" data-testid="tab-overview">
                <Target className="w-4 h-4 mr-2" />
                Visão Geral
              </TabsTrigger>
              <TabsTrigger value="skills" data-testid="tab-skills">
                <Sparkles className="w-4 h-4 mr-2" />
                Habilidades
              </TabsTrigger>
              <TabsTrigger value="outlook" data-testid="tab-outlook">
                <TrendingUp className="w-4 h-4 mr-2" />
                Futuro
              </TabsTrigger>
              <TabsTrigger value="roadmap" data-testid="tab-roadmap">
                <Calendar className="w-4 h-4 mr-2" />
                Roadmap
              </TabsTrigger>
              <TabsTrigger value="courses" data-testid="tab-courses">
                <BookOpen className="w-4 h-4 mr-2" />
                Cursos
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-4">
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

              {mutation.data?.careerOutlook && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardDescription>Demanda de Mercado</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        {mutation.data.careerOutlook.marketDemand === 'growing' && <TrendingUp className="w-5 h-5 text-green-500" />}
                        {mutation.data.careerOutlook.marketDemand === 'stable' && <Target className="w-5 h-5 text-yellow-500" />}
                        {mutation.data.careerOutlook.marketDemand === 'declining' && <TrendingDown className="w-5 h-5 text-red-500" />}
                        <span className="font-semibold capitalize">
                          {mutation.data.careerOutlook.marketDemand === 'growing' ? 'Em Crescimento' : 
                           mutation.data.careerOutlook.marketDemand === 'stable' ? 'Estável' : 'Em Declínio'}
                        </span>
                      </div>
                      {mutation.data.careerOutlook.growthPercentage && (
                        <p className="text-sm text-muted-foreground mt-2">
                          +{mutation.data.careerOutlook.growthPercentage}% em 2-3 anos
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardDescription>Risco de Automação</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Badge 
                        variant={mutation.data.careerOutlook.automationRisk === 'low' ? 'default' : 
                                mutation.data.careerOutlook.automationRisk === 'medium' ? 'secondary' : 'destructive'}
                        className="text-sm"
                      >
                        {mutation.data.careerOutlook.automationRisk === 'low' ? 'Baixo' : 
                         mutation.data.careerOutlook.automationRisk === 'medium' ? 'Médio' : 'Alto'}
                      </Badge>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardDescription>Tempo Estimado</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-primary" />
                        <span className="font-semibold">
                          {mutation.data?.skillRoadmap?.estimatedTimeframe || '6-12 meses'}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>

            <TabsContent value="skills" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
            </TabsContent>

            <TabsContent value="outlook" className="mt-6 space-y-4">
              {mutation.data?.careerOutlook ? (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle>Posicionamento Estratégico</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-foreground/90 leading-relaxed">
                        {mutation.data.careerOutlook.recommendedPositioning}
                      </p>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Tecnologias Emergentes</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mutation.data.careerOutlook.emergingTechnologies.map((tech, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{tech}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Tendências da Indústria</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mutation.data.careerOutlook.industryTrends.map((trend, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <TrendingUp className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{trend}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Oportunidades</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mutation.data.careerOutlook.opportunities.map((opp, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Target className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{opp}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Desafios</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mutation.data.careerOutlook.challenges.map((challenge, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{challenge}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : (
                <Alert>
                  <Info className="w-4 h-4" />
                  <AlertDescription>
                    Previsão de futuro da profissão não disponível para esta análise.
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>

            <TabsContent value="roadmap" className="mt-6 space-y-4">
              {mutation.data?.skillRoadmap ? (
                <>
                  {mutation.data.skillRoadmap.prioritySkills.length > 0 && (
                    <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
                      <CardHeader>
                        <CardTitle className="text-lg">Habilidades Prioritárias</CardTitle>
                        <CardDescription>Foque nestas habilidades primeiro</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {mutation.data.skillRoadmap.prioritySkills.map((skill, i) => (
                            <Badge key={i} variant="default" className="px-3 py-1">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <div className="space-y-4">
                    {mutation.data.skillRoadmap.milestones.map((milestone, i) => (
                      <Card key={i}>
                        <CardHeader>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-primary" />
                            <CardTitle className="text-lg">{milestone.quarter}</CardTitle>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <h4 className="font-semibold text-sm text-muted-foreground mb-2">Habilidades:</h4>
                            <div className="flex flex-wrap gap-2">
                              {milestone.skills.map((skill, j) => (
                                <Badge key={j} variant="outline">{skill}</Badge>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-semibold text-sm text-muted-foreground mb-2">Ações:</h4>
                            <ul className="space-y-1">
                              {milestone.actions.map((action, j) => (
                                <li key={j} className="text-sm flex items-start gap-2">
                                  <span className="text-primary">•</span>
                                  <span>{action}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="pt-2 border-t border-border">
                            <h4 className="font-semibold text-sm text-muted-foreground mb-1">Resultado Esperado:</h4>
                            <p className="text-sm text-foreground/80">{milestone.expectedOutcome}</p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              ) : (
                <Alert>
                  <Info className="w-4 h-4" />
                  <AlertDescription>
                    Roadmap de desenvolvimento não disponível para esta análise.
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>

            <TabsContent value="courses" className="mt-6 space-y-4">
              {mutation.data?.learningPlan && mutation.data.learningPlan.courses.length > 0 ? (
                <>
                  <Alert className="bg-primary/5 border-primary/20">
                    <Info className="w-4 h-4 text-primary" />
                    <AlertDescription>
                      Os links levam direto às páginas de busca das plataformas com o termo relevante. 
                      Plataformas incluem: Coursera, edX, Udemy, Alura, Udacity, Pluralsight, LinkedIn Learning, 
                      DataCamp, Khan Academy, FreeCodeCamp, MIT OpenCourseWare e YouTube.
                    </AlertDescription>
                  </Alert>

                  <Card className="bg-gradient-to-br from-accent/10 to-chart-3/10">
                    <CardHeader>
                      <CardTitle>Resumo do Plano</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Total de Cursos</p>
                        <p className="text-2xl font-bold">{mutation.data.learningPlan.courses.length}</p>
                      </div>
                      {mutation.data.learningPlan.totalEstimatedHours && (
                        <div>
                          <p className="text-sm text-muted-foreground">Horas Estimadas</p>
                          <p className="text-2xl font-bold">{mutation.data.learningPlan.totalEstimatedHours}h</p>
                        </div>
                      )}
                      <div>
                        <p className="text-sm text-muted-foreground">Plataformas</p>
                        <p className="text-2xl font-bold">
                          {new Set(mutation.data.learningPlan.courses.map(c => c.provider)).size}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mutation.data.learningPlan.courses.map((course, i) => (
                      <Card key={i} className="hover-elevate">
                        <CardHeader>
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-base leading-tight">{course.title}</CardTitle>
                            <Badge variant="outline" className="shrink-0">{course.provider}</Badge>
                          </div>
                          <CardDescription className="flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            {course.skillTarget}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="text-xs">
                              {course.level === 'beginner' ? 'Iniciante' : 
                               course.level === 'intermediate' ? 'Intermediário' : 'Avançado'}
                            </Badge>
                            <Badge 
                              variant={course.cost === 'free' ? 'default' : 'secondary'} 
                              className="text-xs"
                            >
                              {course.cost === 'free' ? 'Gratuito' : 
                               course.cost === 'paid' ? 'Pago' : 'Assinatura'}
                            </Badge>
                            {course.estimatedHours && (
                              <Badge variant="secondary" className="text-xs">
                                {Math.round(course.estimatedHours)}h
                              </Badge>
                            )}
                            {course.format && (
                              <Badge variant="outline" className="text-xs">
                                {course.format === 'video' ? 'Vídeo' :
                                 course.format === 'interactive' ? 'Interativo' :
                                 course.format === 'text' ? 'Texto' : 'Misto'}
                              </Badge>
                            )}
                          </div>
                          <Button variant="outline" size="sm" className="w-full" asChild>
                            <a href={course.url} target="_blank" rel="noopener noreferrer" data-testid={`link-course-${i}`}>
                              <ExternalLink className="w-4 h-4 mr-2" />
                              Buscar em {course.provider}
                            </a>
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              ) : (
                <Alert>
                  <Info className="w-4 h-4" />
                  <AlertDescription>
                    Plano de cursos não disponível para esta análise.
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-center pt-4">
            <Button
              variant="outline"
              onClick={() => {
                mutation.reset();
                setCvText("");
                setTargetRole("");
                setLinkedinUrl("");
                setLinkedinData(null);
                setCvImage(null);
                setImagePreview(null);
                setLinkedinImage(null);
                setLinkedinPreview(null);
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
