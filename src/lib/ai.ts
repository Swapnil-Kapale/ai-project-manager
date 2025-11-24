import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY || ''
);

const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

export interface GenerateIssueParams {
  title?: string;
  description?: string;
  projectContext?: string;
}

/**
 * Generate an issue suggestion using AI
 */
export async function generateIssueSuggestion(
  params: GenerateIssueParams
): Promise<{
  title: string;
  description: string;
  type: 'TASK' | 'BUG' | 'STORY' | 'EPIC';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const prompt = `You are an AI assistant helping with project management. Based on the following information, suggest a well-structured issue:

${params.title ? `Title hint: ${params.title}` : ''}
${params.description ? `Description hint: ${params.description}` : ''}
${params.projectContext ? `Project context: ${params.projectContext}` : ''}

Please provide a JSON response with the following structure:
{
  "title": "A clear, concise issue title",
  "description": "A detailed description of the issue with context and requirements",
  "type": "TASK" | "BUG" | "STORY" | "EPIC",
  "priority": "LOW" | "MEDIUM" | "HIGH" | "URGENT"
}

Only return the JSON object, no additional text.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Extract JSON from response (handle markdown code blocks if present)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in AI response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Validate and return
    return {
      title: parsed.title || 'Untitled Issue',
      description: parsed.description || '',
      type: parsed.type || 'TASK',
      priority: parsed.priority || 'MEDIUM',
    };
  } catch (error) {
    console.error('AI generation error:', error);
    throw new Error('Failed to generate issue suggestion');
  }
}

/**
 * Generate AI-powered issue analysis
 */
export async function analyzeIssue(
  title: string,
  description: string
): Promise<{
  summary: string;
  suggestedPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  suggestedType: 'TASK' | 'BUG' | 'STORY' | 'EPIC';
  estimatedEffort: string;
  relatedIssues?: string[];
}> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const prompt = `Analyze the following issue and provide insights:

Title: ${title}
Description: ${description}

Please provide a JSON response with:
{
  "summary": "A brief summary of the issue",
  "suggestedPriority": "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  "suggestedType": "TASK" | "BUG" | "STORY" | "EPIC",
  "estimatedEffort": "1-2 hours" | "2-4 hours" | "1-2 days" | "3-5 days" | "1-2 weeks",
  "relatedIssues": ["suggested related issue titles"]
}

Only return the JSON object.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in AI response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      summary: parsed.summary || '',
      suggestedPriority: parsed.suggestedPriority || 'MEDIUM',
      suggestedType: parsed.suggestedType || 'TASK',
      estimatedEffort: parsed.estimatedEffort || 'Unknown',
      relatedIssues: parsed.relatedIssues || [],
    };
  } catch (error) {
    console.error('AI analysis error:', error);
    throw new Error('Failed to analyze issue');
  }
}

/**
 * Generate AI chat response
 */
export async function chatWithAI(
  message: string,
  context?: {
    projects?: Array<{ name: string; description?: string }>;
    issues?: Array<{ title: string; status: string }>;
  }
): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const contextPrompt = context
    ? `
Context:
${context.projects ? `Projects: ${JSON.stringify(context.projects)}` : ''}
${context.issues ? `Recent Issues: ${JSON.stringify(context.issues)}` : ''}
`
    : '';

  const prompt = `You are an AI assistant for a project management application. Help the user with their question.

${contextPrompt}

User question: ${message}

Provide a helpful, concise response.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('AI chat error:', error);
    throw new Error('Failed to get AI response');
  }
}

