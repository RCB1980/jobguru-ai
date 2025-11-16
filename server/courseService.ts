import type { RecommendedCourse } from "../shared/schema";

interface CourseSearchResult {
  title: string;
  provider: string;
  url: string;
  skillTarget: string;
  level: "beginner" | "intermediate" | "advanced";
  estimatedHours?: number;
  cost: "free" | "paid" | "subscription";
  format?: "video" | "interactive" | "text" | "mixed";
}

export async function searchCourses(
  skillKeywords: string[],
  targetRole: string
): Promise<RecommendedCourse[]> {
  console.log(`[CourseService] Searching courses for skills: ${skillKeywords.join(", ")}`);
  const courses: RecommendedCourse[] = [];

  for (const skill of skillKeywords.slice(0, 5)) {
    try {
      const skillCourses = await findCoursesForSkill(skill, targetRole);
      courses.push(...skillCourses);
      
      if (courses.length >= 10) break;
    } catch (error) {
      console.error(`[CourseService] Error searching for ${skill}:`, error);
    }
  }

  const uniqueCourses = deduplicateCourses(courses);
  console.log(`[CourseService] Found ${uniqueCourses.length} unique courses`);
  
  return uniqueCourses.slice(0, 10);
}

async function findCoursesForSkill(
  skill: string,
  targetRole: string
): Promise<RecommendedCourse[]> {
  const platforms = [
    { name: "Coursera", baseUrl: "https://www.coursera.org" },
    { name: "Udemy", baseUrl: "https://www.udemy.com" },
    { name: "Alura", baseUrl: "https://www.alura.com.br" },
    { name: "LinkedIn Learning", baseUrl: "https://www.linkedin.com/learning" }
  ];

  const courses: RecommendedCourse[] = [];

  for (const platform of platforms.slice(0, 2)) {
    const query = `${skill} ${targetRole} curso ${platform.name}`;
    
    const course: RecommendedCourse = {
      title: `${skill} - Curso Completo`,
      provider: platform.name,
      url: `${platform.baseUrl}/search?q=${encodeURIComponent(skill)}`,
      skillTarget: skill,
      level: inferLevel(skill),
      estimatedHours: estimateHours(skill),
      cost: platform.name === "Alura" || platform.name === "LinkedIn Learning" ? "subscription" : "paid",
      format: "video"
    };
    
    courses.push(course);
  }

  courses.push({
    title: `${skill} - YouTube Learning Path`,
    provider: "YouTube",
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + " tutorial completo")}`,
    skillTarget: skill,
    level: "beginner",
    cost: "free",
    format: "video"
  });

  return courses;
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

function estimateHours(skill: string): number {
  const skillLower = skill.toLowerCase();
  
  if (skillLower.includes("framework") || skillLower.includes("library")) {
    return 20;
  }
  if (skillLower.includes("linguagem") || skillLower.includes("programming")) {
    return 40;
  }
  if (skillLower.includes("soft skill") || skillLower.includes("comunicação")) {
    return 10;
  }
  
  return 15;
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
