
'use server';
/**
 * @fileOverview An AI agent for suggesting connections between students.
 *
 * - suggestConnections - A function that handles the connection suggestion process.
 * - SuggestConnectionsInput - The input type for the suggestConnections function.
 * - SuggestConnectionsOutput - The return type for the suggestConnections function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestConnectionsInputSchema = z.object({
  profileSummary: z
    .string()
    .describe('A summary of the student profile, including domain, stream, and interests.'),
  radiusPreferences: z
    .string()
    .describe('The student radius preferences.'),
  targetInterests: z
    .string()
    .optional()
    .describe('Specific interests the user is looking for in connections (comma-separated).'),
  targetDomain: z
    .string()
    .optional()
    .describe('A specific academic domain the user is interested in connecting with.'),
});
export type SuggestConnectionsInput = z.infer<typeof SuggestConnectionsInputSchema>;

const SuggestConnectionsOutputSchema = z.object({
  suggestedConnections: z
    .array(z.string())
    .describe('A list of suggested student profiles (names or IDs) for connection.'),
  reasoning: z.string().describe('The AI reasoning behind the suggested connections.'),
});
export type SuggestConnectionsOutput = z.infer<typeof SuggestConnectionsOutputSchema>;

export async function suggestConnections(input: SuggestConnectionsInput): Promise<SuggestConnectionsOutput> {
  return suggestConnectionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestConnectionsPrompt',
  input: {schema: SuggestConnectionsInputSchema},
  output: {schema: SuggestConnectionsOutputSchema},
  prompt: `You are an AI assistant designed to suggest connections between students in a social network.

  Given a student's profile summary, radius preferences, and optionally target interests or domains, you will suggest a list of potential connections.
  Consider the current date when making suggestions. Prioritize matches based on shared interests, complementary domains, and proximity based on radius preference.

  Current Date: {{currentDate}}
  Profile Summary: {{{profileSummary}}}
  Radius Preferences: {{{radiusPreferences}}}
  {{#if targetInterests}}Desired Interests in Connections: {{{targetInterests}}}{{/if}}
  {{#if targetDomain}}Desired Domain in Connections: {{{targetDomain}}}{{/if}}

  Format your output as a JSON object with 'suggestedConnections' (an array of names or IDs) and 'reasoning' (your explanation, clearly incorporating how target interests and/or domain influenced the suggestions if they were provided).
`,
});

const suggestConnectionsFlow = ai.defineFlow(
  {
    name: 'suggestConnectionsFlow',
    inputSchema: SuggestConnectionsInputSchema,
    outputSchema: SuggestConnectionsOutputSchema,
  },
  async input => {
    const currentDate = new Date().toLocaleDateString();
    const {output} = await prompt({...input, currentDate});
    return output!;
  }
);
