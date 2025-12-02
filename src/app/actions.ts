
'use server';

import { z } from 'zod';
import { summarizeWorkSubmission } from '@/ai/flows/summarize-work-submissions';

const workSubmissionSchema = z.object({
  submissionText: z.string().min(10, 'Submission must be at least 10 characters long.'),
});

export type FormState = {
  message: string;
  summary?: string;
  tasks?: string[];
  error?: boolean;
};

export async function handleWorkSubmission(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const submissionText = formData.get('submissionText') as string;

  const validatedFields = workSubmissionSchema.safeParse({ submissionText });

  if (!validatedFields.success) {
    return {
      message: 'Invalid submission.',
      error: true,
    };
  }

  try {
    const result = await summarizeWorkSubmission({ submissionText });
    return {
      message: 'Submission analyzed successfully!',
      summary: result.summary,
      tasks: result.tasks,
      error: false,
    };
  } catch (error) {
    console.error('AI analysis failed:', error);
    return {
      message: 'AI analysis failed. Please try again.',
      error: true,
    };
  }
}
