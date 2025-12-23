'use server';

/**
 * @fileOverview Provides personalized recommendations for learning resources and practice materials based on user habits, goals, and skill level.
 *
 * @exports personalizedRecommendations - A function that takes user information and returns personalized recommendations.
 * @exports PersonalizedRecommendationsInput - The input type for the personalizedRecommendations function.
 * @exports PersonalizedRecommendationsOutput - The return type for the personalizedRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedRecommendationsInputSchema = z.object({
  name: z.string().describe('The user\'s name.'),
  learningHabits: z.string().describe('Description of the user\'s learning habits.'),
  learningGoals: z.string().describe('The user\'s goals for learning English.'),
  currentSkillLevel: z
    .enum(['Beginner', 'Intermediate', 'Advanced'])
    .describe('The user\'s current skill level in English.'),
});
export type PersonalizedRecommendationsInput = z.infer<typeof PersonalizedRecommendationsInputSchema>;

const PersonalizedRecommendationsOutputSchema = z.object({
  recommendations: z
    .string()
    .describe('Personalized recommendations for learning resources and practice materials.'),
});
export type PersonalizedRecommendationsOutput = z.infer<typeof PersonalizedRecommendationsOutputSchema>;

export async function personalizedRecommendations(input: PersonalizedRecommendationsInput): Promise<PersonalizedRecommendationsOutput> {
  return personalizedRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedRecommendationsPrompt',
  input: {schema: PersonalizedRecommendationsInputSchema},
  output: {schema: PersonalizedRecommendationsOutputSchema},
  prompt: `You are an expert AI that specializes in providing personalized learning recommendations for IELTS and TOEFL preparation.

  Based on the following information about the user, provide tailored recommendations for resources and practice materials:

  User Name: {{{name}}}
  Learning Habits: {{{learningHabits}}}
  Learning Goals: {{{learningGoals}}}
  Current Skill Level: {{{currentSkillLevel}}}

  Provide specific suggestions for vocabulary exercises, grammar rules, pronunciation practice, and adaptive practice tests that align with their needs and level. Return the recommendations in a well-structured and readable format.
  `,
});

const personalizedRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedRecommendationsFlow',
    inputSchema: PersonalizedRecommendationsInputSchema,
    outputSchema: PersonalizedRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
