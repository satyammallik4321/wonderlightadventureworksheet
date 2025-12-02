'use server';
/**
 * @fileOverview This file defines the DHBS AI Chatbot flow.
 *
 * - dhbsChatbot - The main function to interact with the chatbot.
 * - DhbsChatbotInput - The input type for the chatbot.
 * - DhbsChatbotOutput - The output type for the chatbot.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DhbsChatbotInputSchema = z.object({
  query: z.string().describe('The user\'s question to the chatbot.'),
});
export type DhbsChatbotInput = z.infer<typeof DhbsChatbotInputSchema>;

const DhbsChatbotOutputSchema = z.object({
  response: z.string().describe('The chatbot\'s answer to the user\'s query.'),
});
export type DhbsChatbotOutput = z.infer<typeof DhbsChatbotOutputSchema>;

export async function dhbsChatbot(input: DhbsChatbotInput): Promise<DhbsChatbotOutput> {
  return dhbsChatbotFlow(input);
}

// Since we cannot use the client-side Firebase SDK in a server-side Genkit flow,
// we will simulate data fetching for now. In a real-world scenario, you would
// use the Firebase Admin SDK here to fetch data from Firestore.

const getEmployeesTool = ai.defineTool(
    {
      name: 'getEmployees',
      description: 'Get a list of all employees.',
      inputSchema: z.object({}),
      outputSchema: z.array(z.object({
          id: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          position: z.string(),
          department: z.string(),
      })),
    },
    async () => {
      // This is a mock implementation.
      console.log('Tool: getEmployees called');
      return [
        { id: '1', firstName: 'John', lastName: 'Doe', position: 'Software Engineer', department: 'Technology' },
        { id: '2', firstName: 'Jane', lastName: 'Smith', position: 'Project Manager', department: 'Management' },
      ];
    }
  );

const getWorkSubmissionsTool = ai.defineTool(
    {
        name: 'getWorkSubmissions',
        description: 'Get a list of work submissions for a given employee.',
        inputSchema: z.object({ employeeId: z.string() }),
        outputSchema: z.array(z.object({
            id: z.string(),
            submissionDate: z.string(),
            details: z.string(),
        })),
    },
    async ({ employeeId }) => {
        // This is a mock implementation.
        console.log(`Tool: getWorkSubmissions called for employee ${employeeId}`);
        return [
            { id: 'sub1', submissionDate: new Date().toISOString(), details: 'Worked on feature X.' },
        ];
    }
);


const dhbsChatbotPrompt = ai.definePrompt({
    name: 'dhbsChatbotPrompt',
    input: { schema: DhbsChatbotInputSchema },
    output: { schema: DhbsChatbotOutputSchema },
    tools: [getEmployeesTool, getWorkSubmissionsTool],
    prompt: `You are DHBS, an AI assistant for the WonderlightAdventure employee portal.
    You are helpful and friendly. You can answer questions about employees and their work.
    Use the available tools to answer the user's question.

    User Query: {{{query}}}
    `,
});


const dhbsChatbotFlow = ai.defineFlow(
  {
    name: 'dhbsChatbotFlow',
    inputSchema: DhbsChatbotInputSchema,
    outputSchema: DhbsChatbotOutputSchema,
  },
  async (input) => {
    const { output } = await dhbsChatbotPrompt(input);
    return output!;
  }
);
