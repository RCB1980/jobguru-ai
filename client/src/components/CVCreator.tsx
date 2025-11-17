import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Download, FileText, Upload, Loader2, Image as ImageIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CreateCVResponse } from "@shared/schema";

export function CVCreator() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [userData, setUserData] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [generatedCV, setGeneratedCV] = useState<CreateCVResponse | null>(null);

  const createCVMutation = useMutation({
    mutationFn: async (data: { userData: string; photoBase64?: string }) => {
      const response = await apiRequest("/api/create-cv", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response.json() as Promise<CreateCVResponse>;
    },
    onSuccess: (result: CreateCVResponse) => {
      setGeneratedCV(result);
      toast({
        title: t('cvCreator.success'),
        description: t('cvCreator.successDesc'),
      });
    },
    onError: (error: any) => {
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

    createCVMutation.mutate({ userData, photoBase64 });
  };

  const handleDownload = () => {
    if (!generatedCV) return;

    const blob = new Blob([generatedCV.markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generatedCV.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: t('cvCreator.downloaded'),
      description: t('cvCreator.downloadedDesc', { fileName: generatedCV.fileName }),
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-2" data-testid="title-cv-creator">
          {t('cvCreator.title')}
        </h1>
        <p className="text-muted-foreground text-lg" data-testid="text-cv-subtitle">
          {t('cvCreator.subtitle')}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {t('cvCreator.inputTitle')}
            </CardTitle>
            <CardDescription>{t('cvCreator.inputDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* User Data Input */}
            <div className="space-y-2">
              <Label htmlFor="userData">{t('cvCreator.userDataLabel')}</Label>
              <Textarea
                id="userData"
                data-testid="input-user-data"
                placeholder={t('cvCreator.userDataPlaceholder')}
                value={userData}
                onChange={(e) => setUserData(e.target.value)}
                className="min-h-[300px] resize-none"
              />
              <p className="text-sm text-muted-foreground">
                {userData.length} / {t('cvCreator.minCharacters')}
              </p>
            </div>

            {/* Photo Upload */}
            <div className="space-y-2">
              <Label htmlFor="photo">{t('cvCreator.photoLabel')}</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="photo"
                  data-testid="input-photo"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="cursor-pointer"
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
                    className="w-32 h-32 object-cover rounded-md border"
                  />
                </div>
              )}
            </div>

            <Alert>
              <ImageIcon className="h-4 w-4" />
              <AlertDescription>{t('cvCreator.photoInfo')}</AlertDescription>
            </Alert>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={createCVMutation.isPending || userData.length < 50}
              className="w-full"
              data-testid="button-generate-cv"
            >
              {createCVMutation.isPending ? (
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

        {/* Preview Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {t('cvCreator.previewTitle')}
            </CardTitle>
            <CardDescription>{t('cvCreator.previewDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            {!generatedCV ? (
              <div className="flex flex-col items-center justify-center h-[400px] text-center text-muted-foreground">
                <Upload className="h-16 w-16 mb-4 opacity-50" />
                <p data-testid="text-no-preview">{t('cvCreator.noPreview')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Markdown Preview */}
                <div
                  className="bg-muted/30 p-4 rounded-md border max-h-[400px] overflow-y-auto prose prose-sm max-w-none dark:prose-invert"
                  data-testid="div-cv-preview"
                >
                  <pre className="whitespace-pre-wrap font-sans text-sm">
                    {generatedCV.markdown}
                  </pre>
                </div>

                {/* Download Button */}
                <Button
                  onClick={handleDownload}
                  className="w-full"
                  data-testid="button-download-cv"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {t('cvCreator.downloadButton')} ({generatedCV.fileName})
                </Button>

                <Alert>
                  <FileText className="h-4 w-4" />
                  <AlertDescription>{t('cvCreator.downloadInfo')}</AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
