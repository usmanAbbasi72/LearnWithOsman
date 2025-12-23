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

const ChatMessageSchema = z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
});
type ChatMessage = z.infer<typeof ChatMessageSchema>;

const ChatSpeakingPartnerInputSchema = z.object({
  userInput: z.string().describe('The user input to the AI speaking partner.'),
  conversationHistory: z.array(ChatMessageSchema).optional().describe('The conversation history between the user and the AI.'),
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
  input: {schema: z.object({
    userInput: z.string(),
    formattedHistory: z.string(),
  })},
  output: {schema: ChatSpeakingPartnerOutputSchema},
  prompt: `You are an IELTS examiner. Simulate a speaking test with the user. Ask questions and provide feedback.

Here's the conversation history:
{{{formattedHistory}}}

User Input: {{{userInput}}}

Assistant:`,
});

const chatSpeakingPartnerFlow = ai.defineFlow(
  {
    name: 'chatSpeakingPartnerFlow',
    inputSchema: ChatSpeakingPartnerInputSchema,
    outputSchema: ChatSpeakingPartnerOutputSchema,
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
  async ({ userInput, conversationHistory }) => {
    const formattedHistory = (conversationHistory || [])
      .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n');

    const {output} = await prompt({
        userInput,
        formattedHistory,
    });
    return output!;
  }
);
