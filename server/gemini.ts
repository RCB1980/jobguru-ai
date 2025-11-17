import { GoogleGenAI, Type } from "@google/genai";
import { Document, Paragraph, TextRun, ImageRun, AlignmentType, HeadingLevel, Packer } from "docx";

// This is using Replit's AI Integrations service, which provides Gemini-compatible API access without requiring your own Gemini API key.
const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY!,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL!,
  },
});

// Custom error for Gemini empty responses
class GeminiEmptyResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiEmptyResponseError";
  }
}

// Language mapping helper
function getLanguageInstruction(language?: string): string {
  if (!language) return "";
  
  const languageMap: Record<string, string> = {
    "pt-BR": "IDIOMA: Responda SEMPRE em Português do Brasil (pt-BR).",
    "pt": "IDIOMA: Responda SEMPRE em Português do Brasil (pt-BR).",
    "en-US": "LANGUAGE: Respond ALWAYS in English (en-US).",
    "en": "LANGUAGE: Respond ALWAYS in English (en-US).",
  };
  
  return languageMap[language] || languageMap["en-US"];
}

// Retry helper with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const result = await fn();
      if (attempt > 0) {
        console.log(`[Gemini] Retry succeeded on attempt ${attempt + 1}`);
      }
      return result;
    } catch (error) {
      lastError = error as Error;
      
      if (error instanceof GeminiEmptyResponseError && attempt < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, attempt) + Math.random() * 1000;
        console.log(`[Gemini] Empty response on attempt ${attempt + 1}, retrying in ${Math.round(delay)}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else if (attempt === maxRetries - 1) {
        console.error(`[Gemini] All ${maxRetries} retry attempts failed`);
        throw error;
      } else {
        throw error;
      }
    }
  }
  
  throw lastError || new Error("Unexpected error in retry logic");
}

interface SkillGap {
  skillName: string;
  skillType: "hard" | "soft";
  gapLevel: number;
  recommendedAction: string;
  description: string;
}

interface GapAnalysisResult {
  hardSkills: SkillGap[];
  softSkills: SkillGap[];
  summary: string;
  targetRole: string;
}

export async function analyzeGap(cvText: string, targetRole: string, linkedinData?: any, language?: string): Promise<GapAnalysisResult> {
  const langInstruction = getLanguageInstruction(language);
  let linkedinContext = "";
  
  if (linkedinData) {
    linkedinContext = `

DADOS ADICIONAIS DO LINKEDIN:
${linkedinData.headline ? `Headline atual: ${linkedinData.headline}` : ""}
${linkedinData.about ? `\nSobre: ${linkedinData.about}` : ""}
${linkedinData.skills?.length ? `\nHabilidades no LinkedIn: ${linkedinData.skills.join(", ")}` : ""}
${linkedinData.experience?.length ? `\nÚltimas experiências: ${linkedinData.experience.slice(0, 3).map((exp: any) => `${exp.title} na ${exp.company}`).join(", ")}` : ""}

NOTA: Use estes dados do LinkedIn para enriquecer sua análise e fornecer recomendações mais precisas.`;
  }
  
  const prompt = `${langInstruction}

Análise de Headhunter: Você é um especialista de RH com acesso a milhões de perfis de sucesso. O usuário com o seguinte CV busca a função de "${targetRole}".

CV:
${cvText}${linkedinContext}

TAREFA IMPORTANTE: Compare o CV${linkedinData ? " e os dados do LinkedIn" : ""} com o perfil ideal para "${targetRole}" e identifique EXATAMENTE:
- 2 Hard Skills (habilidades técnicas) que faltam ou precisam ser desenvolvidas
- 3 Soft Skills (habilidades comportamentais) que faltam ou precisam ser desenvolvidas

Para cada uma das 5 skills identificadas:
1. skillName: Nome claro da habilidade
2. skillType: "hard" para hard skills, "soft" para soft skills
3. gapLevel: Nível de lacuna de 1 (pequena) a 5 (grande)
4. description: Breve descrição do porquê essa skill é importante para o cargo
5. recommendedAction: Ação prática e específica (Ex: "Fazer curso X na plataforma Y", "Liderar projeto Z", "Participar de workshop sobre...")

IMPORTANTE: Você DEVE retornar EXATAMENTE 2 hardSkills e 3 softSkills. Não retorne menos nem mais.`;

  console.log(`[Gemini] Starting gap analysis for role: ${targetRole}`);
  const startTime = Date.now();

  const result = await retryWithBackoff(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hardSkills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  skillType: { type: Type.STRING },
                  gapLevel: { type: Type.INTEGER },
                  recommendedAction: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ["skillName", "skillType", "gapLevel", "recommendedAction", "description"],
              },
            },
            softSkills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  skillType: { type: Type.STRING },
                  gapLevel: { type: Type.INTEGER },
                  recommendedAction: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ["skillName", "skillType", "gapLevel", "recommendedAction", "description"],
              },
            },
            summary: { type: Type.STRING },
            targetRole: { type: Type.STRING },
          },
          required: ["hardSkills", "softSkills", "summary", "targetRole"],
        },
      },
    });

    // Access the text content correctly from the response
    const text = response.text;
    
    // Check for empty response (known Gemini 2.5 Pro bug)
    if (!text || text.trim() === "" || text === "{}") {
      console.error(`[Gemini] Empty response detected - text length: ${text?.length || 0}`);
      throw new GeminiEmptyResponseError("Gemini returned empty response");
    }
    
    console.log(`[Gemini] Response received - text length: ${text.length}`);
    
    let parsedResult: GapAnalysisResult;
    try {
      parsedResult = JSON.parse(text) as GapAnalysisResult;
    } catch (parseError) {
      console.error(`[Gemini] JSON parse error:`, parseError);
      console.error(`[Gemini] Raw text (first 500 chars):`, text.substring(0, 500));
      throw new Error("Erro ao processar resposta da IA. Por favor, tente novamente.");
    }
    
    return parsedResult;
  });

  const duration = Date.now() - startTime;
  console.log(`[Gemini] Gap analysis completed in ${duration}ms - Hard: ${result.hardSkills?.length || 0}, Soft: ${result.softSkills?.length || 0}`);
  
  return processGapAnalysisResult(result, targetRole);
}

function processGapAnalysisResult(result: GapAnalysisResult, targetRole: string): GapAnalysisResult {
  
  // Ensure we have the required arrays
  if (!result.hardSkills || !Array.isArray(result.hardSkills)) {
    console.warn("[Gemini] hardSkills not an array, initializing empty");
    result.hardSkills = [];
  }
  if (!result.softSkills || !Array.isArray(result.softSkills)) {
    console.warn("[Gemini] softSkills not an array, initializing empty");
    result.softSkills = [];
  }
  
  // Pad with defaults if needed to ensure we always have 2 hard and 3 soft
  while (result.hardSkills.length < 2) {
    console.warn(`[Gemini] Adding fallback hard skill (current count: ${result.hardSkills.length})`);
    result.hardSkills.push({
      skillName: "Habilidade Técnica Adicional",
      skillType: "hard",
      gapLevel: 3,
      recommendedAction: "Identificar e desenvolver habilidades técnicas relevantes para o cargo",
      description: "Analisar requisitos do cargo e desenvolver competências técnicas necessárias"
    });
  }
  
  while (result.softSkills.length < 3) {
    console.warn(`[Gemini] Adding fallback soft skill (current count: ${result.softSkills.length})`);
    result.softSkills.push({
      skillName: "Habilidade Comportamental Adicional",
      skillType: "soft",
      gapLevel: 3,
      recommendedAction: "Desenvolver habilidades de comunicação e liderança",
      description: "Participar de treinamentos de desenvolvimento profissional"
    });
  }

  return {
    summary: result.summary || `Análise de lacunas para o cargo de ${targetRole}`,
    targetRole: result.targetRole || targetRole,
    hardSkills: result.hardSkills.slice(0, 2),
    softSkills: result.softSkills.slice(0, 3),
  };
}

export async function generateInterviewQuestion(
  role: string,
  history: Array<{ question: string; answer: string }>
): Promise<string> {
  const historyText = history.length === 0
    ? "Esta é a primeira pergunta da entrevista."
    : history.map((h, i) => `
Pergunta ${i + 1}: ${h.question}
Resposta: ${h.answer}
`).join("\n");

  const prompt = `Simulador de Recrutamento: Você é um entrevistador técnico experiente focado na função de "${role}".

Histórico da conversa:
${historyText}

Com base no histórico acima, faça a próxima pergunta mais relevante e desafiadora. Mantenha um tom profissional e exigente. 

IMPORTANTE: Retorne APENAS a pergunta, sem introduções, sem numeração, sem explicações adicionais. Apenas a pergunta pura.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });

  // Access the text content correctly from the response
  const text = response.text || "";
  return text.trim() || "Conte-me sobre sua experiência profissional mais relevante.";
}

export async function provideRealtimeFeedback(
  lastQuestion: string,
  userAnswer: string
): Promise<{ feedback: string; feedbackType: "ok" | "improvement"; isGood: boolean }> {
  const prompt = `Copiloto de Entrevista: Você acabou de ouvir a seguinte pergunta e resposta:

Pergunta: ${lastQuestion}

Resposta do Candidato: ${userAnswer}

Se a resposta precisar de melhoria imediata em estrutura (STAR - Situação, Tarefa, Ação, Resultado) ou conteúdo, forneça uma dica de aprimoramento MUITO concisa (máximo 20 palavras) para ele usar agora.

Se a resposta for perfeita ou muito boa, retorne exatamente "OK" sem explicações adicionais.

Seja direto e objetivo. Apenas a dica ou "OK".`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });

  // Access the text content correctly from the response
  const text = response.text || "";
  const feedback = text.trim() || "Tente ser mais específico na resposta.";
  const isOk = feedback.toUpperCase() === "OK" || feedback.toLowerCase().includes("perfeita") || feedback.toLowerCase().includes("excelente");
  
  return {
    feedback: isOk ? "Resposta perfeita! Continue assim." : feedback,
    feedbackType: isOk ? "ok" : "improvement",
    isGood: isOk,
  };
}

export async function generateAnswerSuggestion(
  question: string,
  role: string,
  language?: string
): Promise<string> {
  const languageInstruction = getLanguageInstruction(language);
  
  const prompt = `${languageInstruction}

Coach de Entrevistas: Você é um mentor experiente ajudando um candidato a melhorar suas respostas de entrevista para o cargo de "${role}".

Pergunta da Entrevista: ${question}

INSTRUÇÕES:
1. Crie uma resposta EXEMPLO usando o método STAR (Situação, Tarefa, Ação, Resultado)
2. A resposta deve ser educativa e demonstrar como estruturar uma boa resposta
3. Seja específico, concreto e profissional
4. Use aproximadamente 100-150 palavras
5. Destaque pontos-chave que tornam a resposta eficaz

REGRAS ABSOLUTAS DE FORMATAÇÃO:
- NUNCA use símbolos de asterisco (*) em NENHUM lugar do texto
- NUNCA use dois asteriscos (**) para negrito
- NUNCA use underline (_) ou hífen (-) para formatação
- NUNCA use marcadores de lista (•, -, *, 1., 2.)
- NUNCA use hashtags (#) para títulos
- Escreva como se estivesse falando naturalmente em um documento de texto simples
- Separe ideias diferentes em parágrafos distintos
- Deixe UMA linha em branco entre cada parágrafo (espaçamento duplo)
- Use apenas palavras e pontuação normal (. , : ; ! ?)

ESTRUTURA:
Parágrafo 1: Explique brevemente o método STAR e sua importância

Parágrafo 2: Apresente um exemplo de resposta estruturada (Situação e Tarefa)

Parágrafo 3: Continue o exemplo (Ação e Resultado)

Parágrafo 4: Dê 1-2 dicas do que torna essa resposta forte

Lembre-se: Texto puro, sem qualquer formatação especial. Apenas parágrafos bem espaçados.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });

  const text = response.text || "";
  
  // Remove any asterisks that might still appear
  const cleanText = text.replace(/\*\*/g, '').replace(/\*/g, '').trim();
  
  return cleanText || "Estruture sua resposta usando o método STAR: Situação, Tarefa, Ação e Resultado. Seja específico e demonstre o impacto das suas ações.";
}

export async function extractTextFromImage(imageBase64: string, mimeType: string): Promise<string> {
  const prompt = `Você é um especialista em extração de texto de imagens de currículos (CV/Resume). 
  
Analise esta imagem e extraia TODO o texto do currículo de forma estruturada e organizada.

INSTRUÇÕES IMPORTANTES:
- Extraia TODO o conteúdo de texto visível
- Mantenha a estrutura lógica (seções, títulos, listas)
- Preserve informações de experiência profissional, educação, habilidades, contato
- Se houver tabelas ou listas, formate-as de forma legível
- Corrija erros evidentes de OCR se houver
- Se não conseguir ler algo claramente, indique com [ilegível]

Retorne apenas o texto extraído, sem comentários adicionais.`;

  console.log(`[Gemini] Extracting text from CV image (${mimeType})`);
  const startTime = Date.now();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{
        role: "user",
        parts: [
          { text: prompt },
          { 
            inlineData: {
              mimeType: mimeType,
              data: imageBase64
            }
          }
        ]
      }],
    });

    const text = response.text || "";
    const duration = Date.now() - startTime;
    
    if (!text || text.length < 20) {
      console.error(`[Gemini] Extracted text too short or empty (${text.length} chars) in ${duration}ms`);
      throw new Error("Não foi possível extrair texto suficiente da imagem. Verifique se a imagem está legível.");
    }

    console.log(`[Gemini] Successfully extracted ${text.length} characters in ${duration}ms`);
    return text.trim();
  } catch (error: any) {
    console.error(`[Gemini] Text extraction failed:`, error);
    throw new Error("Erro ao extrair texto da imagem. Por favor, tente uma imagem mais clara ou digite o texto manualmente.");
  }
}

export async function generateCopilotSuggestion(question: string, targetRole: string): Promise<string> {
  const prompt = `Você é um coach de carreira experiente ajudando um candidato durante uma entrevista REAL para a vaga de "${targetRole}".

O entrevistador acabou de fazer a seguinte pergunta:
"${question}"

TAREFA: Forneça uma sugestão de resposta CONCISA (máximo 80 palavras) que o candidato pode usar como base.

DIRETRIZES:
- Use STAR compacto quando comportamental (1-2 frases por elemento: Situação/Tarefa, Ação, Resultado)
- Se técnica: mencione 2-3 conceitos-chave específicos do cargo
- Destaque 1-2 competências relevantes para "${targetRole}"
- Seja específico e prático, não genérico
- Tom profissional e confiante

IMPORTANTE: Retorne APENAS a sugestão prática, sem introduções. Máxima brevidade mantendo qualidade e especificidade.`;

  console.log(`[Gemini] Generating copilot suggestion for role: ${targetRole}`);
  const startTime = Date.now();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const suggestion = response.text || "";
    const duration = Date.now() - startTime;
    
    if (!suggestion || suggestion.length < 20) {
      console.error(`[Gemini] Suggestion too short or empty (${suggestion.length} chars) in ${duration}ms`);
      throw new Error("Não foi possível gerar uma sugestão adequada.");
    }

    console.log(`[Gemini] Successfully generated suggestion (${suggestion.length} chars) in ${duration}ms`);
    return suggestion.trim();
  } catch (error: any) {
    console.error(`[Gemini] Copilot suggestion failed:`, error);
    throw new Error("Erro ao gerar sugestão. Por favor, tente novamente.");
  }
}

export async function extractLinkedInProfile(imageBase64: string, mimeType: string): Promise<any> {
  const prompt = `Você é um especialista em extração de dados de perfis do LinkedIn. 

Analise este screenshot do perfil do LinkedIn e extraia os dados estruturados em formato JSON.

INSTRUÇÕES IMPORTANTES:
- Extraia o nome, headline (título profissional atual)
- Extraia a seção "Sobre" ou "About" (resumo profissional)
- Extraia todas as experiências profissionais visíveis (título do cargo, empresa, duração, descrição)
- Extraia informações de educação (instituição, curso/grau, área de estudo)
- Extraia habilidades (skills) listadas no perfil
- Se alguma informação não estiver visível ou legível, omita do JSON
- Corrija erros evidentes de OCR

FORMATO DE SAÍDA (JSON):
{
  "headline": "Título profissional atual",
  "about": "Resumo profissional completo",
  "experience": [
    {
      "title": "Cargo",
      "company": "Nome da empresa",
      "duration": "Jan 2020 - Presente",
      "description": "Descrição do que fez nesta posição"
    }
  ],
  "education": [
    {
      "school": "Nome da instituição",
      "degree": "Bacharelado/Mestrado/etc",
      "field": "Área de estudo"
    }
  ],
  "skills": ["Skill 1", "Skill 2", "Skill 3"]
}

Retorne APENAS o JSON, sem comentários adicionais.`;

  console.log(`[Gemini] Extracting LinkedIn profile data from image (${mimeType})`);
  const startTime = Date.now();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{
        role: "user",
        parts: [
          { text: prompt },
          { 
            inlineData: {
              mimeType: mimeType,
              data: imageBase64
            }
          }
        ]
      }],
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "";
    const duration = Date.now() - startTime;
    
    if (!text || text.length < 10) {
      console.error(`[Gemini] Extracted LinkedIn data too short or empty (${text.length} chars) in ${duration}ms`);
      throw new Error("Não foi possível extrair dados do perfil do LinkedIn. Verifique se a imagem está legível.");
    }

    const linkedinData = JSON.parse(text);
    linkedinData.extractedFrom = "screenshot";

    console.log(`[Gemini] Successfully extracted LinkedIn profile in ${duration}ms`);
    return linkedinData;
  } catch (error: any) {
    console.error(`[Gemini] LinkedIn extraction failed:`, error);
    throw new Error("Erro ao extrair dados do LinkedIn. Por favor, tente uma imagem mais clara ou digite as informações manualmente.");
  }
}

interface CareerOutlook {
  marketDemand: "growing" | "stable" | "declining";
  growthPercentage?: number;
  automationRisk: "low" | "medium" | "high";
  emergingTechnologies: string[];
  industryTrends: string[];
  opportunities: string[];
  challenges: string[];
  recommendedPositioning: string;
}

export async function generateCareerOutlook(cvText: string, targetRole: string, linkedinData?: any, language?: string): Promise<CareerOutlook> {
  const langInstruction = getLanguageInstruction(language);
  let context = `CV: ${cvText}`;
  
  if (linkedinData) {
    context += `\n\nDados do LinkedIn: ${linkedinData.headline || ""} - ${linkedinData.about || ""}`;
  }

  const prompt = `${langInstruction}

Análise de Futuro Profissional: Você é um analista de mercado de trabalho e tendências de carreira com expertise em previsões baseadas em dados.

${context}

Cargo Alvo: "${targetRole}"

TAREFA: Analise o futuro desta profissão nos próximos 2-3 anos considerando:
1. Demanda de mercado (growing/stable/declining) e percentual de crescimento estimado
2. Risco de automação (low/medium/high) - considere impacto de IA e tecnologia
3. Tecnologias emergentes relevantes para este cargo (mínimo 3)
4. Tendências da indústria que impactam esta função (mínimo 3)
5. Oportunidades de crescimento e especialização (mínimo 3)
6. Desafios que profissionais enfrentarão (mínimo 2)
7. Posicionamento recomendado para se destacar no mercado (1 parágrafo estratégico)

IMPORTANTE: Base suas previsões em tendências reais de mercado, dados de emprego e evolução tecnológica.`;

  console.log(`[Gemini] Generating career outlook for: ${targetRole}`);
  const startTime = Date.now();

  const result = await retryWithBackoff(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            marketDemand: { type: Type.STRING },
            growthPercentage: { type: Type.NUMBER },
            automationRisk: { type: Type.STRING },
            emergingTechnologies: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            industryTrends: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            opportunities: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            challenges: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendedPositioning: { type: Type.STRING }
          },
          required: ["marketDemand", "automationRisk", "emergingTechnologies", "industryTrends", "opportunities", "challenges", "recommendedPositioning"]
        }
      }
    });

    const text = response.text;
    if (!text || text.trim() === "" || text === "{}") {
      throw new GeminiEmptyResponseError("Gemini returned empty response for career outlook");
    }

    const parsed: CareerOutlook = JSON.parse(text);
    return parsed;
  });

  const duration = Date.now() - startTime;
  console.log(`[Gemini] Career outlook generated in ${duration}ms`);
  
  return result;
}

interface RoadmapMilestone {
  quarter: string;
  skills: string[];
  actions: string[];
  expectedOutcome: string;
}

interface SkillRoadmap {
  milestones: RoadmapMilestone[];
  prioritySkills: string[];
  estimatedTimeframe: string;
}

export async function generateSkillRoadmap(
  cvText: string,
  targetRole: string,
  hardSkills: any[],
  softSkills: any[],
  linkedinData?: any,
  language?: string
): Promise<SkillRoadmap> {
  const langInstruction = getLanguageInstruction(language);
  let context = `CV: ${cvText}`;
  
  if (linkedinData) {
    context += `\n\nDados do LinkedIn: ${linkedinData.headline || ""}`;
  }

  const skillGaps = [
    ...hardSkills.map(s => `${s.skillName} (Hard Skill, nível ${s.gapLevel}/5)`),
    ...softSkills.map(s => `${s.skillName} (Soft Skill, nível ${s.gapLevel}/5)`)
  ].join(", ");

  const prompt = `${langInstruction}

Planejador de Desenvolvimento de Carreira: Crie um roadmap temporal detalhado para desenvolver as habilidades necessárias.

${context}

Cargo Alvo: "${targetRole}"
Lacunas Identificadas: ${skillGaps}

TAREFA: Crie um roadmap de desenvolvimento dividido em trimestres (quarters) para os próximos 6-12 meses:

1. Para cada trimestre (Q1 2025, Q2 2025, etc):
   - Liste 2-3 habilidades específicas a desenvolver
   - Defina 3-4 ações práticas concretas (cursos, projetos, certificações)
   - Descreva o resultado esperado ao final do trimestre

2. Identifique as top 3-5 habilidades prioritárias para focar primeiro

3. Estime o tempo total necessário para atingir nível competitivo

IMPORTANTE: Seja específico, prático e realista. Priorize habilidades com maior impacto na carreira.`;

  console.log(`[Gemini] Generating skill roadmap for: ${targetRole}`);
  const startTime = Date.now();

  const result = await retryWithBackoff(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            milestones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  quarter: { type: Type.STRING },
                  skills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  actions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  expectedOutcome: { type: Type.STRING }
                },
                required: ["quarter", "skills", "actions", "expectedOutcome"]
              }
            },
            prioritySkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            estimatedTimeframe: { type: Type.STRING }
          },
          required: ["milestones", "prioritySkills", "estimatedTimeframe"]
        }
      }
    });

    const text = response.text;
    if (!text || text.trim() === "" || text === "{}") {
      throw new GeminiEmptyResponseError("Gemini returned empty response for skill roadmap");
    }

    const parsed: SkillRoadmap = JSON.parse(text);
    return parsed;
  });

  const duration = Date.now() - startTime;
  console.log(`[Gemini] Skill roadmap generated in ${duration}ms with ${result.milestones.length} milestones`);
  
  return result;
}

/**
 * Generate a professional CV in clean text format using Gemini AI
 */
export async function generateCVWithAI(
  userData: string,
  photoBase64?: string,
  userEmail?: string
): Promise<string> {
  console.log('[Gemini] Generating CV with AI...');
  const startTime = Date.now();

  const prompt = `Você é um especialista em criação de currículos profissionais. Crie um currículo completo e profissional em TEXTO LIMPO (SEM MARKDOWN) baseado nas informações fornecidas pelo usuário.

IMPORTANTE: NÃO USE NENHUM SÍMBOLO DE MARKDOWN. Use apenas texto simples sem formatação especial.

INFORMAÇÕES DO USUÁRIO:
${userData}

${userEmail ? `E-mail: ${userEmail}` : ''}

${photoBase64 ? 'NOTA: O usuário forneceu uma foto profissional. Mencione no cabeçalho que foto está anexada.' : ''}

INSTRUÇÕES DE FORMATAÇÃO:

1. ESTRUTURA DO CURRÍCULO:
   - Cabeçalho: Nome completo em LETRAS MAIÚSCULAS
   - Informações de contato logo abaixo do nome
   - Seções principais separadas por linhas em branco
   - Use as seções: Resumo Profissional, Experiência Profissional, Formação Acadêmica, Habilidades Técnicas, Habilidades Interpessoais, Certificações (se houver), Idiomas (se houver), Projetos Relevantes (se houver)

2. REGRAS DE FORMATAÇÃO OBRIGATÓRIAS (SIGA RIGOROSAMENTE):
   - PROIBIDO usar símbolos: # * ** *** _ __ - + (backtick) > [ ] ( ) | ~
   - PROIBIDO usar markdown de qualquer tipo
   - PROIBIDO usar listas com símbolos (-, *, +, números seguidos de ponto)
   - Use APENAS texto puro sem qualquer símbolo especial
   - TÍTULOS DE SEÇÕES: Use LETRAS MAIÚSCULAS seguidas de dois pontos
   - Subtítulos (cargos, empresas, cursos): Primeira letra maiúscula de cada palavra importante
   - Todas as frases devem começar com letra MAIÚSCULA
   - Separação visual: use APENAS linhas em branco (não símbolos)

3. ESPAÇAMENTO E ORGANIZAÇÃO:
   - 2 linhas em branco entre seções principais
   - 1 linha em branco entre itens dentro da mesma seção
   - Informações de contato em linhas separadas
   - Datas entre parênteses após o título do cargo/curso

4. EXEMPLO DE ESTRUTURA:

NOME COMPLETO DA PESSOA
E-mail: email@exemplo.com
Telefone: (XX) XXXXX-XXXX
Localização: Cidade, Estado
LinkedIn: linkedin.com/in/perfil
${photoBase64 ? 'Foto: Anexada' : ''}


RESUMO PROFISSIONAL:

Breve descrição da experiência e objetivos profissionais.


EXPERIÊNCIA PROFISSIONAL:

Cargo na Empresa (Mês/Ano - Mês/Ano)
Empresa: Nome da Empresa
Principais responsabilidades e conquistas. Use verbos de ação e quantifique resultados sempre que possível.

Cargo Anterior na Outra Empresa (Mês/Ano - Mês/Ano)
Empresa: Nome da Empresa
Descrição das atividades e resultados alcançados.


FORMAÇÃO ACADÊMICA:

Grau - Curso (Mês/Ano - Mês/Ano)
Instituição: Nome da Universidade
Localização: Cidade, Estado


HABILIDADES TÉCNICAS:

Linguagens de Programação: Lista de linguagens
Frameworks: Lista de frameworks
Ferramentas: Lista de ferramentas


HABILIDADES INTERPESSOAIS:

Lista de habilidades separadas por vírgula.


IDIOMAS:

Português: Nível
Inglês: Nível


5. IMPORTANTE:
   - Ortografia impecável em português brasileiro
   - Seja conciso e profissional
   - Use verbos de ação no pretérito para experiências passadas
   - Quantifique resultados quando possível (Ex: "Aumentou vendas em 30%")
   - Mantenha formatação consistente em todo o documento
   - Se faltar informação crítica, use (A PREENCHER)
   - Não invente informações não fornecidas
   - O currículo deve ter entre 1-2 páginas de conteúdo

6. NÃO INCLUA:
   - Informações sensíveis (CPF, RG, data de nascimento)
   - NENHUM símbolo de markdown: # * ** _  __ - + (backtick) > --- === [ ] ( ) |
   - NENHUM símbolo de lista ou formatação especial
   - Comentários ou observações adicionais
   - Informações não fornecidas pelo usuário

LEMBRE-SE: Este currículo será usado em texto puro. NÃO use markdown. Use APENAS texto simples.

Gere APENAS o conteúdo do currículo em texto limpo sem símbolos especiais.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });

  let cvText = response.text || "";
  
  // Clean up potential markdown artifacts
  cvText = cvText.trim();
  
  // Remove markdown code blocks if present
  cvText = cvText.replace(/```[\s\S]*?```/g, '');
  cvText = cvText.replace(/`([^`]+)`/g, '$1');
  
  // Remove any remaining markdown symbols that might slip through
  cvText = cvText.replace(/^#{1,6}\s+/gm, ''); // Remove markdown headers
  cvText = cvText.replace(/\*\*\*([^*]+)\*\*\*/g, '$1'); // Remove bold italic
  cvText = cvText.replace(/\*\*([^*]+)\*\*/g, '$1'); // Remove bold
  cvText = cvText.replace(/\*([^*]+)\*/g, '$1'); // Remove italic
  cvText = cvText.replace(/__([^_]+)__/g, '$1'); // Remove underline bold
  cvText = cvText.replace(/_([^_]+)_/g, '$1'); // Remove underline italic
  cvText = cvText.replace(/^[-*+]\s+/gm, ''); // Remove list bullets (-, *, +)
  cvText = cvText.replace(/^\d+\.\s+/gm, ''); // Remove numbered lists
  cvText = cvText.replace(/^[=\-]{3,}$/gm, ''); // Remove horizontal rules (---, ===)
  cvText = cvText.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1'); // Remove markdown links
  cvText = cvText.replace(/!\[([^\]]*)\]\([^\)]+\)/g, ''); // Remove markdown images
  cvText = cvText.replace(/^>\s+/gm, ''); // Remove blockquotes
  
  // Validate that we got a non-empty response
  if (!cvText || cvText.length < 50) {
    throw new Error("Falha ao gerar currículo. Por favor, tente novamente com mais informações.");
  }

  const duration = Date.now() - startTime;
  console.log(`[Gemini] CV generated in ${duration}ms, length: ${cvText.length} chars`);
  
  return cvText;
}

/**
 * Convert CV text to .docx format with embedded photo
 */
export async function convertCVToDocx(
  cvText: string,
  photoBase64?: string
): Promise<Buffer> {
  console.log('[Gemini] Converting CV to .docx format...');
  
  const sections: Paragraph[] = [];
  const lines = cvText.split('\n');
  
  // Add photo if provided and valid
  if (photoBase64) {
    try {
      // Remove data URL prefix if present
      const base64Data = photoBase64.replace(/^data:image\/\w+;base64,/, '');
      
      // Validate base64 format
      if (!base64Data || base64Data.length < 100) {
        console.warn('[Gemini] Invalid or too small photo base64, skipping photo');
      } else {
        const imageBuffer = Buffer.from(base64Data, 'base64');
        
        // Verify buffer is valid (at least has some bytes)
        if (imageBuffer.length > 100) {
          sections.push(
            new Paragraph({
              children: [
                new ImageRun({
                  data: imageBuffer,
                  transformation: {
                    width: 120,
                    height: 120,
                  },
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            })
          );
          console.log('[Gemini] Photo added to CV (', imageBuffer.length, 'bytes)');
        } else {
          console.warn('[Gemini] Photo buffer too small, skipping');
        }
      }
    } catch (error) {
      console.error('[Gemini] Error adding photo to docx, continuing without photo:', error);
      // Continue without photo rather than failing entirely
    }
  }
  
  // Process lines and create formatted paragraphs
  let firstNonEmptyLine = true;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip completely empty lines
    if (!line) {
      continue;
    }
    
    // Detect section headers (all caps with colon, like "RESUMO PROFISSIONAL:")
    const isSectionHeader = /^[A-ZÀ-Ú\s]+:/.test(line);
    
    // Detect name (first non-empty line only)
    // Should be alphabetic characters and spaces, no colon at end, reasonable length
    const isName = firstNonEmptyLine && 
                   /^[A-ZÀ-Úa-zà-ú\s]+$/.test(line) && 
                   !line.endsWith(':') &&
                   line.length >= 3 && 
                   line.length <= 60;
    
    // Reset flag after processing first non-empty line regardless of whether it's a name
    const wasFirstLine = firstNonEmptyLine;
    firstNonEmptyLine = false;
    
    // Detect subsection titles - job titles or education with dates
    // Must have dates pattern like (2020-2022), (2020 - Atual), (Jan/2020 - Dez/2022)
    const isSubsection = /^[A-ZÀ-Ú].+\(.*\d{4}.*(Atual|Presente|\d{4}).*\)/i.test(line);
    
    // Detect field labels - flexible for uppercase/lowercase/hyphenated
    // E-mail:, E-MAIL:, Telefone:, TELEFONE:, LinkedIn:, etc.
    const fieldLabelMatch = line.match(/^([A-ZÀ-Ú][A-ZÀ-Úa-zà-ú\s-]+?):\s*(.+)/);
    const isFieldLabel = fieldLabelMatch !== null && fieldLabelMatch[1].length < 30; // Label shouldn't be too long
    
    if (isName) {
      // Name - large, bold, centered
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              bold: true,
              size: 32, // 16pt
            }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
        })
      );
    } else if (isSectionHeader) {
      // Section headers - bold, larger, extra spacing
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              bold: true,
              size: 28, // 14pt
            }),
          ],
          spacing: { before: 300, after: 150 },
        })
      );
    } else if (isSubsection) {
      // Subsection titles (job titles, education) - bold, medium size
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              bold: true,
              size: 24, // 12pt
            }),
          ],
          spacing: { before: 200, after: 100 },
        })
      );
    } else if (fieldLabelMatch) {
      // Field labels - split into bold label + regular value using match groups
      const label = fieldLabelMatch[1];
      const value = fieldLabelMatch[2];
      
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: label + ': ',
              bold: true,
              size: 22, // 11pt
            }),
            new TextRun({
              text: value,
              size: 22,
            }),
          ],
          spacing: { after: 80 },
        })
      );
    } else {
      // Regular text
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              size: 22, // 11pt
            }),
          ],
          spacing: { after: 80 },
        })
      );
    }
  }
  
  // CRITICAL: Ensure document always has at least one paragraph
  // Handles edge cases: invalid photo + empty/whitespace CV text
  if (sections.length === 0) {
    console.warn('[Gemini] No content generated, adding placeholder message');
    sections.push(
      new Paragraph({
        children: [
          new TextRun({
            text: "Currículo vazio – nenhuma informação fornecida.",
            size: 22,
            italics: true,
          }),
        ],
        alignment: AlignmentType.CENTER,
      })
    );
  }
  
  // Create document
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: sections,
      },
    ],
  });
  
  // Generate buffer
  const buffer = await Packer.toBuffer(doc);
  
  console.log('[Gemini] CV converted to .docx, size:', buffer.length, 'bytes');
  
  return buffer;
}
