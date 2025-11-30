import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Download, FileText, Upload, Loader2, Image as ImageIcon, ClipboardCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";

export function CVCreator() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [userData, setUserData] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [generatedCV, setGeneratedCV] = useState<string>("");
  const [currentBlobUrl, setCurrentBlobUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const createCVMutation = useMutation({
    mutationFn: async (data: { userData: string; photoBase64?: string }) => {
      const response = await fetch("/api/create-cv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to generate CV");
      }

      // Get filename from Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      const fileNameMatch = contentDisposition?.match(/filename="(.+)"/);
      const fileName = fileNameMatch ? fileNameMatch[1] : `Curriculo_${new Date().toISOString().split('T')[0]}.docx`;

      // Get blob and create download
      const blob = await response.blob();
      
      // Revoke previous blob URL if exists
      if (currentBlobUrl) {
        URL.revokeObjectURL(currentBlobUrl);
      }
      
      const url = URL.createObjectURL(blob);
      setCurrentBlobUrl(url);
      
      return { fileName, blobUrl: url };
    },
    onSuccess: (result) => {
      setIsGenerating(false);
      toast({
        title: t('cvCreator.success'),
        description: t('cvCreator.generatedSuccess'),
      });
    },
    onError: (error: any) => {
      setIsGenerating(false);
      toast({
        title: t('cvCreator.error'),
        description: error.message || t('cvCreator.errorDesc'),
        variant: "destructive",
      });
    },
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: t('common.error'),
        description: t('cvCreator.invalidPhotoType'),
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: t('common.error'),
        description: t('cvCreator.photoTooLarge'),
        variant: "destructive",
      });
      return;
    }

    setPhotoFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (userData.length < 50) {
      toast({
        title: t('common.error'),
        description: t('cvCreator.notEnoughData'),
        variant: "destructive",
      });
      return;
    }

    // Set loading state immediately for instant feedback
    setIsGenerating(true);

    let photoBase64: string | undefined;
    if (photoFile) {
      const reader = new FileReader();
      photoBase64 = await new Promise((resolve) => {
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.readAsDataURL(photoFile);
      });
    }

    // First generate the CV text for preview
    try {
      const response = await fetch("/api/generate-cv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ userData }),
      });

      if (response.ok) {
        const cvText = await response.text();
        setGeneratedCV(cvText);
      } else {
        // Clear preview on error
        setGeneratedCV("");
        setIsGenerating(false);
        const error = await response.json();
        toast({
          title: t('cvCreator.error'),
          description: error.message || t('cvCreator.errorDesc'),
          variant: "destructive",
        });
        return;
      }
    } catch (error: any) {
      setGeneratedCV("");
      setIsGenerating(false);
      toast({
        title: t('cvCreator.error'),
        description: error.message || t('cvCreator.errorDesc'),
        variant: "destructive",
      });
      return;
    }

    // Then generate the .docx file
    createCVMutation.mutate({ userData, photoBase64 });
  };

  const handleDownload = () => {
    if (createCVMutation.data?.blobUrl) {
      const a = document.createElement('a');
      a.href = createCVMutation.data.blobUrl;
      a.download = createCVMutation.data.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      toast({
        title: t('cvCreator.success'),
        description: t('cvCreator.downloadedDesc', { fileName: createCVMutation.data.fileName }),
      });
      
      // Revoke blob URL after download to free memory
      setTimeout(() => {
        if (createCVMutation.data?.blobUrl) {
          URL.revokeObjectURL(createCVMutation.data.blobUrl);
          setCurrentBlobUrl(null);
        }
      }, 100);
    }
  };

  const handleEvaluate = () => {
    if (generatedCV) {
      // Store CV in sessionStorage to pass to gap analysis
      sessionStorage.setItem('cvForAnalysis', generatedCV);
      sessionStorage.setItem('shouldAnalyzeCV', 'true');
      setLocation('/');
    }
  };

  return (
    <div className="container mx-auto px-4 pt-4 pb-8 md:pt-8 md:pb-12 max-w-7xl">
      <div className="mb-4 md:mb-6 text-center">
        <h1 className="text-2xl md:text-4xl font-bold mb-2" data-testid="title-cv-creator">
          {t('cvCreator.title')}
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg" data-testid="text-cv-subtitle">
          {t('cvCreator.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Left Column: Input Form */}
        <div className="lg:max-h-[calc(100vh-16rem)]">
          <Card className="h-full max-h-full flex flex-col overflow-hidden">
            <CardHeader className="py-3 md:py-6">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <FileText className="h-4 w-4 md:h-5 md:w-5" />
                {t('cvCreator.inputTitle')}
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">{t('cvCreator.inputDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 md:space-y-4 flex-1 overflow-y-auto py-3 md:py-6">
              {/* User Data Input */}
              <div className="space-y-2">
                <Label htmlFor="userData">{t('cvCreator.userDataLabel')}</Label>
                <Textarea
                  id="userData"
                  data-testid="input-user-data"
                  placeholder={t('cvCreator.userDataPlaceholder')}
                  value={userData}
                  onChange={(e) => setUserData(e.target.value)}
                  className="min-h-[150px] md:min-h-[300px] resize-none"
                />
                <p className="text-sm text-muted-foreground">
                  {userData.length} / {t('cvCreator.minCharacters')}
                </p>
              </div>

              {/* Photo Upload */}
              <div className="space-y-2">
                <Label htmlFor="photo" className="text-sm">{t('cvCreator.photoLabel')}</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="photo"
                    data-testid="input-photo"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="cursor-pointer text-sm"
                  />
                  {photoPreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPhotoFile(null);
                        setPhotoPreview(null);
                      }}
                      data-testid="button-remove-photo"
                    >
                      {t('common.delete')}
                    </Button>
                  )}
                </div>
                {photoPreview && (
                  <div className="mt-2">
                    <img
                      src={photoPreview}
                      alt="Preview"
                      data-testid="img-photo-preview"
                      className="w-20 h-20 md:w-32 md:h-32 object-cover rounded-md border"
                    />
                  </div>
                )}
              </div>

              <Alert className="py-2 md:py-3">
                <ImageIcon className="h-3 w-3 md:h-4 md:w-4" />
                <AlertDescription className="text-xs md:text-sm">{t('cvCreator.photoInfo')}</AlertDescription>
              </Alert>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || userData.length < 50}
                className="w-full dark:bg-gradient-to-r dark:from-purple-500 dark:via-pink-500 dark:to-orange-500 dark:hover:from-purple-600 dark:hover:via-pink-600 dark:hover:to-orange-600 dark:text-white"
                data-testid="button-generate-cv"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('cvCreator.generating')}
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    {t('cvCreator.generateButton')}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Preview & Actions */}
        <div className="lg:max-h-[calc(100vh-16rem)]">
          <Card className="h-full max-h-full flex flex-col overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t('cvCreator.previewTitle')}
              </CardTitle>
              <CardDescription>{t('cvCreator.previewDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-hidden">
              <ResizablePanelGroup direction="vertical" className="h-full">
                {/* Preview Panel */}
                <ResizablePanel defaultSize={65} minSize={40}>
                  <div className="h-full px-6 py-4">
                    <ScrollArea className="h-full border rounded-md p-4 bg-muted/30">
                      {generatedCV ? (
                        <div className="whitespace-pre-wrap text-sm" data-testid="text-cv-preview">
                          {generatedCV}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground" data-testid="text-no-preview">
                          <p>{t('cvCreator.noPreview')}</p>
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </ResizablePanel>

                {/* Resizable Handle */}
                <ResizableHandle withHandle />

                {/* Action Buttons Panel */}
                <ResizablePanel defaultSize={35} minSize={25}>
                  <div className="h-full px-6 py-6 flex flex-col justify-center">
                    {generatedCV ? (
                      <div className="space-y-3">
                        <Button
                          onClick={handleDownload}
                          disabled={!createCVMutation.isSuccess}
                          className="w-full"
                          data-testid="button-download-cv"
                        >
                          {createCVMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              {t('cvCreator.generating')}
                            </>
                          ) : (
                            <>
                              <Download className="mr-2 h-4 w-4" />
                              {t('cvCreator.downloadButton')}
                            </>
                          )}
                        </Button>

                        <Button
                          onClick={handleEvaluate}
                          variant="outline"
                          className="w-full"
                          data-testid="button-evaluate-cv"
                        >
                          <ClipboardCheck className="mr-2 h-4 w-4" />
                          {t('cvCreator.evaluateButton')}
                        </Button>

                        <Alert>
                          <Download className="h-4 w-4" />
                          <AlertDescription>{t('cvCreator.downloadInfo')}</AlertDescription>
                        </Alert>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground text-sm text-center">
                        <p>{t('cvCreator.generateToSee')}</p>
                      </div>
                    )}
                  </div>
                </ResizablePanel>
              </ResizablePanelGroup>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
