
'use server';

/**
 * @fileOverview Provides adaptive practice tests based on the user's skill level.
 *
 * - getAdaptivePracticeTest - A function that returns a practice test adapted to the user's skill level.
 * - AdaptivePracticeTestInput - The input type for the getAdaptivePracticeTest function.
 * - AdaptivePracticeTestOutput - The return type for the getAdaptivePracticeTest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdaptivePracticeTestInputSchema = z.object({
  userLevel: z
    .enum(['beginner', 'intermediate', 'advanced'])
    .describe('The current skill level of the user.'),
  examBrand: z
    .enum(['IELTS', 'TOEFL'])
    .describe('The brand of the exam, e.g. IELTS or TOEFL.'),
  examType: z
    .enum(['speaking', 'listening', 'reading', 'writing'])
    .describe('The type of exam the user wants to practice.'),
  topic: z
    .string()
    .optional()
    .describe('A specific topic for the test, e.g. "space exploration" or "environmental issues"'),
  performanceHistory: z
    .array(z.number())
    .describe(
      'An array of the user scores in recent practice tests.  Empty array if the user is new.'
    ),
});
export type AdaptivePracticeTestInput = z.infer<typeof AdaptivePracticeTestInputSchema>;

const QuestionSchema = z.object({
  questionText: z.string(),
  options: z.array(z.string()),
  correctAnswer: z.string(),
});

const AdaptivePracticeTestOutputSchema = z.object({
  essayText: z.string().describe("The full text of the reading comprehension essay."),
  timeLimitSeconds: z.number().describe("The time limit in seconds for reading the essay."),
  questions: z.array(QuestionSchema).describe("An array of multiple-choice questions about the essay."),
  difficultyLevel: z
    .enum(['beginner', 'intermediate', 'advanced'])
    .describe('The difficulty level of the test.'),
  explanation: z
    .string()
    .describe('An explanation of why this test was chosen for the user.'),
});

export type AdaptivePracticeTestOutput = z.infer<typeof AdaptivePracticeTestOutputSchema>;

export async function getAdaptivePracticeTest(
  input: AdaptivePracticeTestInput
): Promise<AdaptivePracticeTestOutput> {
  return adaptivePracticeTestFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adaptivePracticeTestPrompt',
  input: {schema: AdaptivePracticeTestInputSchema},
  output: {schema: AdaptivePracticeTestOutputSchema},
  prompt: `You are an expert in creating adaptive practice tests for IELTS and TOEFL preparation.

You will generate a practice test based on the user's skill level, exam type, and performance history.
The output must be a JSON object that strictly adheres to the provided schema.

Generate a {{userLevel}} level reading comprehension test for the {{examBrand}} exam type.
{{#if topic}}
The test should be about the topic: {{{topic}}}.
{{/if}}

The response must be a JSON object with the following structure:
- "essayText": A reading passage of 3-4 paragraphs.
- "timeLimitSeconds": A reasonable time limit in seconds for reading the essay (e.g., 180 for intermediate).
- "questions": An array of 3-4 multiple-choice questions based on the essay. Each question object should have "questionText", an array of "options", and the "correctAnswer".
- "difficultyLevel": The difficulty level of the generated test.
- "explanation": A brief explanation of why this test was chosen for the user.
`,
});

const adaptivePracticeTestFlow = ai.defineFlow(
  {
    name: 'adaptivePracticeTestFlow',
    inputSchema: AdaptivePracticeTestInputSchema,
    outputSchema: AdaptivePracticeTestOutputSchema,
    flow: {
      retries: {
        max: 5,
        backoff: {
          initial: '2s',
          factor: 2,
          max: '60s',
        }
      }
    },
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
