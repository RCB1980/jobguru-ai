import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Briefcase, MapPin, DollarSign, ExternalLink, Search, Globe, Building2, TrendingUp } from "lucide-react";
import type { JobSuggestion } from "@shared/schema";

// Adzuna supported countries with names
const COUNTRIES = [
  { code: "br", name: "Brasil", flag: "🇧🇷" },
  { code: "us", name: "United States", flag: "🇺🇸" },
  { code: "gb", name: "United Kingdom", flag: "🇬🇧" },
  { code: "ca", name: "Canada", flag: "🇨🇦" },
  { code: "au", name: "Australia", flag: "🇦🇺" },
  { code: "de", name: "Germany", flag: "🇩🇪" },
  { code: "fr", name: "France", flag: "🇫🇷" },
  { code: "in", name: "India", flag: "🇮🇳" },
  { code: "it", name: "Italy", flag: "🇮🇹" },
  { code: "at", name: "Austria", flag: "🇦🇹" },
  { code: "nl", name: "Netherlands", flag: "🇳🇱" },
  { code: "nz", name: "New Zealand", flag: "🇳🇿" },
  { code: "pl", name: "Poland", flag: "🇵🇱" },
  { code: "ru", name: "Russia", flag: "🇷🇺" },
  { code: "sg", name: "Singapore", flag: "🇸🇬" },
  { code: "za", name: "South Africa", flag: "🇿🇦" },
];

interface JobSuggestionsProps {
  gapAnalysisId?: string;
  initialTargetRole?: string;
  initialCvText?: string;
}

export default function JobSuggestions({ gapAnalysisId, initialTargetRole, initialCvText }: JobSuggestionsProps) {
  const { t } = useTranslation();
  
  // Search filters
  const [targetRole, setTargetRole] = useState(initialTargetRole || "");
  const [country, setCountry] = useState("br");
  const [location, setLocation] = useState("");
  const [remote, setRemote] = useState(false);
  const [page, setPage] = useState(1);

  // Trigger search
  const [searchParams, setSearchParams] = useState<{
    targetRole: string;
    country: string;
    location: string;
    remote: boolean;
    page: number;
  } | null>(null);

  // Fetch jobs
  const { data: jobsData, isLoading, error } = useQuery<{
    jobs: JobSuggestion[];
    totalResults: number;
    page: number;
    resultsPerPage: number;
    targetRole: string;
    location?: string;
    country: string;
  }>({
    queryKey: ["/api/job-suggestions", searchParams],
    enabled: !!searchParams,
    queryFn: async () => {
      const response = await fetch("/api/job-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gapAnalysisId,
          cvText: initialCvText,
          targetRole: searchParams!.targetRole,
          country: searchParams!.country,
          location: searchParams!.location || undefined,
          remote: searchParams!.remote,
          page: searchParams!.page,
          resultsPerPage: 20,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erro ao buscar vagas");
      }

      return response.json();
    },
  });

  const handleSearch = () => {
    if (!targetRole.trim()) {
      return;
    }

    setSearchParams({
      targetRole: targetRole.trim(),
      country,
      location: location.trim(),
      remote,
      page: 1,
    });
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (!searchParams) return;
    
    setSearchParams({
      ...searchParams,
      page: newPage,
    });
    setPage(newPage);
  };

  const formatSalary = (salary?: { min?: number; max?: number; currency?: string }) => {
    if (!salary || (!salary.min && !salary.max)) return null;
    
    const formatter = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: salary.currency || 'USD',
      minimumFractionDigits: 0,
    });

    if (salary.min && salary.max) {
      return `${formatter.format(salary.min)} - ${formatter.format(salary.max)}`;
    } else if (salary.min) {
      return `A partir de ${formatter.format(salary.min)}`;
    } else if (salary.max) {
      return `Até ${formatter.format(salary.max)}`;
    }
    return null;
  };

  const selectedCountry = COUNTRIES.find(c => c.code === country);

  return (
    <div className="space-y-6">
      {/* Search Filters */}
      <Card data-testid="card-job-search-filters">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            {t("jobs.searchTitle")}
          </CardTitle>
          <CardDescription>{t("jobs.searchDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Target Role */}
          <div className="space-y-2">
            <Label htmlFor="input-target-role">{t("jobs.targetRole")}</Label>
            <Input
              id="input-target-role"
              data-testid="input-target-role"
              placeholder={t("jobs.targetRolePlaceholder")}
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>

          {/* Country Selection */}
          <div className="space-y-2">
            <Label htmlFor="select-country">{t("jobs.country")}</Label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger id="select-country" data-testid="select-country">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.code} value={c.code} data-testid={`country-${c.code}`}>
                    <span className="flex items-center gap-2">
                      <span>{c.flag}</span>
                      <span>{c.name}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Location (City/State) */}
          <div className="space-y-2">
            <Label htmlFor="input-location">{t("jobs.location")}</Label>
            <div className="flex gap-2">
              <Input
                id="input-location"
                data-testid="input-location"
                placeholder={t("jobs.locationPlaceholder")}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="flex-1"
              />
              <Button
                variant={remote ? "default" : "outline"}
                onClick={() => setRemote(!remote)}
                data-testid="button-toggle-remote"
                className="shrink-0"
              >
                <Globe className="h-4 w-4 mr-2" />
                {t("jobs.remote")}
              </Button>
            </div>
          </div>

          {/* Search Button */}
          <Button
            onClick={handleSearch}
            disabled={!targetRole.trim() || isLoading}
            data-testid="button-search-jobs"
            className="w-full dark:bg-gradient-to-r dark:from-purple-500 dark:via-pink-500 dark:to-orange-500 dark:hover:from-purple-600 dark:hover:via-pink-600 dark:hover:to-orange-600 dark:text-white"
          >
            <Search className="h-4 w-4 mr-2" />
            {isLoading ? t("jobs.searching") : t("jobs.searchButton")}
          </Button>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" data-testid="alert-job-search-error">
          <AlertDescription>
            {error instanceof Error ? error.message : t("jobs.errorGeneric")}
          </AlertDescription>
        </Alert>
      )}

      {/* Results */}
      {jobsData && (
        <div className="space-y-4">
          {/* Results Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm text-muted-foreground" data-testid="text-job-count">
                {t("jobs.resultsFound", { 
                  count: jobsData.totalResults,
                  role: jobsData.targetRole,
                  country: selectedCountry?.name || jobsData.country,
                })}
              </p>
            </div>
            {jobsData.location && (
              <Badge variant="secondary" data-testid="badge-search-location">
                <MapPin className="h-3 w-3 mr-1" />
                {jobsData.location}
              </Badge>
            )}
          </div>

          {/* Job Cards */}
          {jobsData.jobs.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">{t("jobs.noResults")}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {jobsData.jobs.map((job) => (
                <Card key={job.id} className="hover-elevate" data-testid={`card-job-${job.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{job.title}</CardTitle>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            <span>{job.company}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{job.location}</span>
                          </div>
                          {job.salary && (
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-4 w-4" />
                              <span>{formatSalary(job.salary)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {job.matchScore !== undefined && (
                        <Badge
                          variant={job.matchScore >= 70 ? "default" : "secondary"}
                          className="shrink-0"
                          data-testid={`badge-match-score-${job.id}`}
                        >
                          <TrendingUp className="h-3 w-3 mr-1" />
                          {job.matchScore}% Match
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {job.description.replace(/<[^>]*>/g, '')} {/* Strip HTML tags */}
                    </p>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">
                        {t("jobs.postedAt", {
                          date: new Date(job.createdAt).toLocaleDateString(),
                        })}
                      </p>
                      <Button
                        variant="default"
                        size="sm"
                        asChild
                        data-testid={`button-apply-${job.id}`}
                      >
                        <a href={job.url} target="_blank" rel="noopener noreferrer">
                          {t("jobs.applyButton")}
                          <ExternalLink className="h-4 w-4 ml-2" />
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination */}
          {jobsData.jobs.length > 0 && jobsData.totalResults > jobsData.resultsPerPage && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1 || isLoading}
                data-testid="button-prev-page"
              >
                {t("jobs.previousPage")}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t("jobs.pageInfo", { page, total: Math.ceil(jobsData.totalResults / jobsData.resultsPerPage) })}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= Math.ceil(jobsData.totalResults / jobsData.resultsPerPage) || isLoading}
                data-testid="button-next-page"
              >
                {t("jobs.nextPage")}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Initial State */}
      {!searchParams && !error && (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t("jobs.initialMessage")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
