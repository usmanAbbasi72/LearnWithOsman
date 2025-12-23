'use server';

/**
 * @fileOverview A flow for simulating an IELTS examiner for speaking practice.
 *
 * - chatWithSpeakingPartner - A function that simulates an IELTS examiner, asking questions and providing feedback.
 * - ChatSpeakingPartnerInput - The input type for the chatWithSpeakingPartner function.
 * - ChatSpeakingPartnerOutput - The return type for the chatWithSpeakingPartner function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatSpeakingPartnerInputSchema = z.object({
  userInput: z.string().describe('The user input to the AI speaking partner.'),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).optional().describe('The conversation history between the user and the AI.'),
});
export type ChatSpeakingPartnerInput = z.infer<typeof ChatSpeakingPartnerInputSchema>;

const ChatSpeakingPartnerOutputSchema = z.object({
  response: z.string().describe('The AI speaking partner response.'),
});
export type ChatSpeakingPartnerOutput = z.infer<typeof ChatSpeakingPartnerOutputSchema>;

export async function chatWithSpeakingPartner(input: ChatSpeakingPartnerInput): Promise<ChatSpeakingPartnerOutput> {
  return chatSpeakingPartnerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatSpeakingPartnerPrompt',
  input: {schema: ChatSpeakingPartnerInputSchema},
  output: {schema: ChatSpeakingPartnerOutputSchema},
  prompt: `You are an IELTS examiner. Simulate a speaking test with the user. Ask questions and provide feedback.

  Here's the conversation history:
  {{#each conversationHistory}}
    {{#if (eq role \"user\")}}User: {{content}}{{/if}}
    {{#if (eq role \"assistant\")}}Assistant: {{content}}{{/if}}
  {{/each}}

  User Input: {{{userInput}}}

  Assistant:`, // The prompt should use the conversation history to maintain context
});

const chatSpeakingPartnerFlow = ai.defineFlow(
  {
    name: 'chatSpeakingPartnerFlow',
    inputSchema: ChatSpeakingPartnerInputSchema,
    outputSchema: ChatSpeakingPartnerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
