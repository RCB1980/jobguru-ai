import type { RecommendedCourse } from "../shared/schema";

interface Platform {
  name: string;
  baseUrl: string;
  cost: "free" | "paid" | "subscription";
  searchPath?: string;
}

const PLATFORMS: Platform[] = [
  { name: "Coursera", baseUrl: "https://www.coursera.org", cost: "subscription", searchPath: "/search?query=" },
  { name: "edX", baseUrl: "https://www.edx.org", cost: "free", searchPath: "/search?q=" },
  { name: "Udemy", baseUrl: "https://www.udemy.com", cost: "paid", searchPath: "/courses/search/?q=" },
  { name: "Alura", baseUrl: "https://www.alura.com.br", cost: "subscription", searchPath: "/busca?query=" },
  { name: "Udacity", baseUrl: "https://www.udacity.com", cost: "paid", searchPath: "/courses/all?search=" },
  { name: "Pluralsight", baseUrl: "https://www.pluralsight.com", cost: "subscription", searchPath: "/search?q=" },
  { name: "LinkedIn Learning", baseUrl: "https://www.linkedin.com/learning", cost: "subscription", searchPath: "/search?keywords=" },
  { name: "DataCamp", baseUrl: "https://www.datacamp.com", cost: "subscription", searchPath: "/search?q=" },
  { name: "Khan Academy", baseUrl: "https://www.khanacademy.org", cost: "free", searchPath: "/search?page_search_query=" },
  { name: "FreeCodeCamp", baseUrl: "https://www.freecodecamp.org", cost: "free", searchPath: "/news/search/?query=" },
  { name: "MIT OpenCourseWare", baseUrl: "https://ocw.mit.edu", cost: "free", searchPath: "/search/?q=" },
  { name: "YouTube", baseUrl: "https://www.youtube.com", cost: "free", searchPath: "/results?search_query=" }
];

export async function searchCourses(
  skillKeywords: string[],
  targetRole: string
): Promise<RecommendedCourse[]> {
  console.log(`[CourseService] Searching courses for ${skillKeywords.length} skills`);
  const courses: RecommendedCourse[] = [];
  const maxSkills = Math.min(skillKeywords.length, 6);
  
  for (let i = 0; i < maxSkills; i++) {
    const skill = skillKeywords[i];
    const platformsToUse = selectPlatformsForSkill(skill, i);
    
    for (const platform of platformsToUse) {
      try {
        const course = await findBestCourseForSkill(skill, targetRole, platform);
        if (course) {
          courses.push(course);
        }
      } catch (error) {
        console.error(`[CourseService] Error finding course for ${skill} on ${platform.name}:`, error);
      }
      
      if (courses.length >= 12) break;
    }
    
    if (courses.length >= 12) break;
  }

  const uniqueCourses = deduplicateCourses(courses);
  console.log(`[CourseService] Found ${uniqueCourses.length} unique courses`);
  
  return uniqueCourses.slice(0, 10);
}

function selectPlatformsForSkill(skill: string, skillIndex: number): Platform[] {
  const skillLower = skill.toLowerCase();
  const selected: Platform[] = [];
  
  if (skillLower.includes("python") || skillLower.includes("data") || skillLower.includes("machine learning")) {
    selected.push(
      PLATFORMS.find(p => p.name === "Coursera")!,
      PLATFORMS.find(p => p.name === "DataCamp")!
    );
  } else if (skillLower.includes("web") || skillLower.includes("javascript") || skillLower.includes("react")) {
    selected.push(
      PLATFORMS.find(p => p.name === "Udemy")!,
      PLATFORMS.find(p => p.name === "FreeCodeCamp")!
    );
  } else if (skillLower.includes("cloud") || skillLower.includes("aws") || skillLower.includes("devops")) {
    selected.push(
      PLATFORMS.find(p => p.name === "Udacity")!,
      PLATFORMS.find(p => p.name === "Pluralsight")!
    );
  } else {
    const startIndex = skillIndex % (PLATFORMS.length - 3);
    selected.push(
      PLATFORMS[startIndex],
      PLATFORMS[(startIndex + 3) % PLATFORMS.length]
    );
  }
  
  return selected.filter(p => p !== undefined);
}

async function findBestCourseForSkill(
  skill: string,
  targetRole: string,
  platform: Platform
): Promise<RecommendedCourse | null> {
  const level = inferLevel(skill);
  const searchUrl = platform.baseUrl + (platform.searchPath || "/search?q=") + encodeURIComponent(skill);
  
  const course: RecommendedCourse = {
    title: formatCourseTitle(skill, platform.name),
    provider: platform.name,
    url: searchUrl,
    skillTarget: skill,
    level,
    estimatedHours: estimateHours(skill, level),
    cost: platform.cost,
    format: inferFormat(platform.name)
  };
  
  return course;
}

function formatCourseTitle(skill: string, provider: string): string {
  const templates = {
    "Coursera": `${skill} Specialization`,
    "edX": `${skill} Professional Certificate`,
    "Udemy": `Curso Completo de ${skill}`,
    "Alura": `Formação ${skill}`,
    "Udacity": `${skill} Nanodegree`,
    "Pluralsight": `${skill} Path`,
    "LinkedIn Learning": `${skill} Essential Training`,
    "DataCamp": `${skill} Track`,
    "Khan Academy": `${skill} Fundamentals`,
    "FreeCodeCamp": `${skill} Certification`,
    "MIT OpenCourseWare": `Introduction to ${skill}`,
    "YouTube": `${skill} - Tutorial Completo`
  };
  
  return templates[provider as keyof typeof templates] || `${skill} Course`;
}

function inferFormat(provider: string): "video" | "interactive" | "text" | "mixed" {
  const interactive = ["DataCamp", "FreeCodeCamp", "Khan Academy"];
  const mixed = ["Coursera", "edX", "Udacity"];
  
  if (interactive.includes(provider)) return "interactive";
  if (mixed.includes(provider)) return "mixed";
  return "video";
}

function inferLevel(skill: string): "beginner" | "intermediate" | "advanced" {
  const beginnerKeywords = ["básico", "introdução", "fundamentos", "iniciante"];
  const advancedKeywords = ["avançado", "expert", "master", "senior", "arquitetura"];
  
  const skillLower = skill.toLowerCase();
  
  if (beginnerKeywords.some(k => skillLower.includes(k))) {
    return "beginner";
  }
  if (advancedKeywords.some(k => skillLower.includes(k))) {
    return "advanced";
  }
  return "intermediate";
}

function estimateHours(skill: string, level: string): number {
  const skillLower = skill.toLowerCase();
  let baseHours = 15;
  
  if (skillLower.includes("framework") || skillLower.includes("library")) {
    baseHours = 20;
  } else if (skillLower.includes("linguagem") || skillLower.includes("programming") || skillLower.includes("language")) {
    baseHours = 40;
  } else if (skillLower.includes("soft skill") || skillLower.includes("comunicação") || skillLower.includes("communication")) {
    baseHours = 10;
  } else if (skillLower.includes("data") || skillLower.includes("machine learning") || skillLower.includes("ai")) {
    baseHours = 30;
  }
  
  if (level === "beginner") return baseHours;
  if (level === "advanced") return baseHours * 1.5;
  return baseHours * 1.2;
}

function deduplicateCourses(courses: RecommendedCourse[]): RecommendedCourse[] {
  const seen = new Set<string>();
  const unique: RecommendedCourse[] = [];
  
  for (const course of courses) {
    const key = `${course.provider}-${course.skillTarget}`.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(course);
    }
  }
  
  return unique;
}

export function generateSuggestedOrder(courses: RecommendedCourse[]): string[] {
  const beginnerCourses = courses.filter(c => c.level === "beginner");
  const intermediateCourses = courses.filter(c => c.level === "intermediate");
  const advancedCourses = courses.filter(c => c.level === "advanced");
  
  return [
    ...beginnerCourses.map(c => c.title),
    ...intermediateCourses.map(c => c.title),
    ...advancedCourses.map(c => c.title)
  ];
}
