// Adzuna API Integration Service
// Documentation: https://developer.adzuna.com/overview

interface AdzunaJobListing {
  id: string;
  title: string;
  company: {
    display_name: string;
  };
  location: {
    display_name: string;
    area?: string[];
  };
  description: string;
  salary_min?: number;
  salary_max?: number;
  salary_is_predicted?: string;
  category?: {
    tag: string;
    label: string;
  };
  created: string; // ISO date string
  redirect_url: string;
}

interface AdzunaSearchResponse {
  results: AdzunaJobListing[];
  count: number;
  mean?: number;
}

// Supported countries (16 total)
export const ADZUNA_COUNTRIES = {
  BR: "br", // Brazil
  US: "us", // United States
  GB: "gb", // United Kingdom
  CA: "ca", // Canada
  AU: "au", // Australia
  DE: "de", // Germany
  FR: "fr", // France
  IN: "in", // India
  IT: "it", // Italy
  AT: "at", // Austria
  NL: "nl", // Netherlands
  NZ: "nz", // New Zealand
  PL: "pl", // Poland
  RU: "ru", // Russia
  SG: "sg", // Singapore
  ZA: "za", // South Africa
} as const;

export type AdzunaCountryCode = typeof ADZUNA_COUNTRIES[keyof typeof ADZUNA_COUNTRIES];

// Check if country is supported
export function isSupportedCountry(countryCode: string): boolean {
  return Object.values(ADZUNA_COUNTRIES).includes(countryCode.toLowerCase() as AdzunaCountryCode);
}

// Get country name from code
export function getCountryName(countryCode: string): string {
  const names: Record<string, string> = {
    br: "Brasil",
    us: "United States",
    gb: "United Kingdom",
    ca: "Canada",
    au: "Australia",
    de: "Germany",
    fr: "France",
    in: "India",
    it: "Italy",
    at: "Austria",
    nl: "Netherlands",
    nz: "New Zealand",
    pl: "Poland",
    ru: "Russia",
    sg: "Singapore",
    za: "South Africa",
  };
  return names[countryCode.toLowerCase()] || countryCode.toUpperCase();
}

/**
 * Search for jobs using Adzuna API
 * @param params Search parameters
 * @returns Promise with job listings
 */
export async function searchJobs(params: {
  country: string;
  what: string; // Job title/keywords (e.g., "software engineer")
  where?: string; // Location (e.g., "São Paulo", "California")
  remote?: boolean; // Filter for remote jobs
  page?: number;
  resultsPerPage?: number;
}): Promise<AdzunaSearchResponse> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    throw new Error(
      "Adzuna API credentials not configured. Please set ADZUNA_APP_ID and ADZUNA_APP_KEY environment variables."
    );
  }

  const { country, what, where, remote = false, page = 1, resultsPerPage = 20 } = params;

  // Validate country
  if (!isSupportedCountry(country)) {
    throw new Error(
      `Country "${country}" is not supported by Adzuna. Supported countries: ${Object.values(ADZUNA_COUNTRIES).join(", ")}`
    );
  }

  // Build URL
  const baseUrl = `https://api.adzuna.com/v1/api/jobs/${country.toLowerCase()}/search/${page}`;
  const queryParams = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: resultsPerPage.toString(),
    what: what,
  });

  // Add location filter if provided
  if (where && where.trim()) {
    queryParams.append("where", where);
  }

  // Add remote filter if requested
  if (remote) {
    queryParams.append("what", `${what} remote`); // Append "remote" to search query
  }

  const url = `${baseUrl}?${queryParams.toString()}`;

  console.log(`[Adzuna] Searching jobs: country=${country}, role="${what}", location="${where || "any"}", remote=${remote}`);

  try {
    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Adzuna] API error (${response.status}):`, errorText);
      throw new Error(`Adzuna API error: ${response.status} ${response.statusText}`);
    }

    const data: AdzunaSearchResponse = await response.json();
    console.log(`[Adzuna] Found ${data.count} jobs (showing ${data.results.length})`);

    return data;
  } catch (error) {
    console.error("[Adzuna] Search failed:", error);
    throw error;
  }
}

/**
 * Calculate match score between job and user's CV/skills
 * Simple keyword matching - can be enhanced with AI in future
 */
export function calculateMatchScore(
  job: AdzunaJobListing,
  userSkills: string[],
  targetRole: string
): number {
  if (!userSkills || userSkills.length === 0) {
    return 50; // Default score if no skills provided
  }

  const jobText = `${job.title} ${job.description} ${job.company.display_name}`.toLowerCase();
  const matchedSkills = userSkills.filter(skill =>
    jobText.includes(skill.toLowerCase())
  );

  const skillMatchPercent = (matchedSkills.length / userSkills.length) * 100;

  // Bonus if job title closely matches target role
  const titleMatchBonus = job.title.toLowerCase().includes(targetRole.toLowerCase()) ? 20 : 0;

  // Calculate final score (capped at 100)
  const score = Math.min(100, Math.round(skillMatchPercent * 0.7 + titleMatchBonus));

  return score;
}

/**
 * Transform Adzuna job listing to our internal format
 */
export function transformAdzunaJob(
  job: AdzunaJobListing,
  matchScore?: number
): {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary?: { min?: number; max?: number; currency?: string };
  url: string;
  createdAt: string;
  matchScore?: number;
} {
  return {
    id: job.id,
    title: job.title,
    company: job.company.display_name,
    location: job.location.display_name,
    description: job.description,
    salary: job.salary_min || job.salary_max
      ? {
          min: job.salary_min,
          max: job.salary_max,
          currency: "USD", // Adzuna typically returns local currency, but we'll default to USD
        }
      : undefined,
    url: job.redirect_url,
    createdAt: job.created,
    matchScore,
  };
}
