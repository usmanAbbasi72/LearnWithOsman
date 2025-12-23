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

const AdaptivePracticeTestOutputSchema = z.object({
  testContent: z.string().describe('The content of the practice test.'),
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

Consider the following:
* Exam Brand: {{{examBrand}}}
* User Level: {{{userLevel}}}
* Exam Type: {{{examType}}}
{{#if topic}}
* Topic: {{{topic}}}
{{/if}}
* Performance History: {{{performanceHistory}}}

Generate a test that is appropriate for the user's current skill level and focuses on areas where they need the most improvement.

If the user provides a topic, the test should be about that topic.

Explanation: Explain why this test was chosen for the user.
Test Content: The content of the practice test.
Difficulty Level: The difficulty level of the test.

Output in JSON format.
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
