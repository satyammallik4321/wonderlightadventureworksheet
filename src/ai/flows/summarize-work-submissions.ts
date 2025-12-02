'use server';
/**
 * @fileOverview This file defines a Genkit flow for summarizing employee work submissions.
 *
 * - summarizeWorkSubmission - A function that takes a work submission as input and returns a summary and categorized tasks.
 * - SummarizeWorkSubmissionInput - The input type for the summarizeWorkSubmission function.
 * - SummarizeWorkSubmissionOutput - The return type for the summarizeWorkSubmission function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeWorkSubmissionInputSchema = z.object({
  submissionText: z
    .string()
    .describe('The text content of the employee work submission.'),
});
export type SummarizeWorkSubmissionInput = z.infer<typeof SummarizeWorkSubmissionInputSchema>;

const SummarizeWorkSubmissionOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the work submission.'),
  tasks: z.array(z.string()).describe('A list of categorized tasks extracted from the submission.'),
});
export type SummarizeWorkSubmissionOutput = z.infer<typeof SummarizeWorkSubmissionOutputSchema>;

export async function summarizeWorkSubmission(
  input: SummarizeWorkSubmissionInput
): Promise<SummarizeWorkSubmissionOutput> {
  return summarizeWorkSubmissionFlow(input);
}

const summarizeWorkSubmissionPrompt = ai.definePrompt({
  name: 'summarizeWorkSubmissionPrompt',
  input: {schema: SummarizeWorkSubmissionInputSchema},
  output: {schema: SummarizeWorkSubmissionOutputSchema},
  prompt: `You are an AI assistant tasked with summarizing employee work submissions and categorizing tasks.

  Please provide a concise summary of the following work submission and extract a list of categorized tasks.

  Work Submission:
  {{submissionText}}

  Summary:
  Tasks:`, // The AI model will generate the summary and tasks after this prompt.
});

const summarizeWorkSubmissionFlow = ai.defineFlow(
  {
    name: 'summarizeWorkSubmissionFlow',
    inputSchema: SummarizeWorkSubmissionInputSchema,
    outputSchema: SummarizeWorkSubmissionOutputSchema,
  },
  async input => {
    const {output} = await summarizeWorkSubmissionPrompt(input);
    return output!;
  }
);
