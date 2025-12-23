'use server';

/**
 * @fileOverview AI-powered scoring and feedback flow for speaking and writing submissions.
 *
 * This file defines a Genkit flow that takes user submissions (audio or text),
 * uses AI to score them, and provides feedback on areas for improvement.
 *
 * @exports aiScoringAndFeedback - The main function to trigger the AI scoring and feedback flow.
 * @exports AIScoringAndFeedbackInput - The input type for the aiScoringAndFeedback function.
 * @exports AIScoringAndFeedbackOutput - The output type for the aiScoringAndFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIScoringAndFeedbackInputSchema = z.object({
  submissionType: z.enum(['speaking', 'writing']).describe('The type of submission: speaking or writing.'),
  submissionContent: z.string().describe('The content of the submission. For speaking, this should be a data URI of the audio file. For writing, this should be the text of the essay.'),
  isSpeaking: z.boolean().optional(),
});
export type AIScoringAndFeedbackInput = z.infer<typeof AIScoringAndFeedbackInputSchema>;

const AIScoringAndFeedbackOutputSchema = z.object({
  bandScore: z.number().describe('The overall band score (0-9) assigned by the AI. This is only applicable for writing. For speaking, this is the transcription of the audio, so return 0.'),
  feedback: z.string().describe('Detailed feedback on the submission, including areas for improvement. For speaking submissions, this should be the transcription of the audio.'),
});
export type AIScoringAndFeedbackOutput = z.infer<typeof AIScoringAndFeedbackOutputSchema>;

export async function aiScoringAndFeedback(input: AIScoringAndFeedbackInput): Promise<AIScoringAndFeedbackOutput> {
  return aiScoringAndFeedbackFlow({...input, isSpeaking: input.submissionType === 'speaking'});
}

const prompt = ai.definePrompt({
  name: 'aiScoringAndFeedbackPrompt',
  input: {schema: AIScoringAndFeedbackInputSchema},
  output: {schema: AIScoringAndFeedbackOutputSchema},
  prompt: `You are an IELTS examiner. You will receive a {{submissionType}} submission from a student.

  If the submission type is 'writing', you will provide a band score (0-9) and feedback on areas for improvement.
  
  If the submission type is 'speaking', you will transcribe the audio and provide the transcription as the feedback. Set the band score to 0.

  Here is the submission:
  {{#if isSpeaking}}
    {{media url=submissionContent}}
  {{else}}
    {{{submissionContent}}}
  {{/if}}
  
  Provide the output in the specified JSON format.
  `,
});

const aiScoringAndFeedbackFlow = ai.defineFlow(
  {
    name: 'aiScoringAndFeedbackFlow',
    inputSchema: AIScoringAndFeedbackInputSchema,
    outputSchema: AIScoringAndFeedbackOutputSchema,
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
