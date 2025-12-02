'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { handleWorkSubmission, type FormState } from '@/app/actions';
import { Separator } from '../ui/separator';
import { CheckCircle, Loader2, ListTree, FileText } from 'lucide-react';
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking, useFirestore, useUser } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';

const initialState: FormState = {
  message: '',
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Analyze & Submit
    </Button>
  );
}

export function WorkSubmission() {
  const [state, formAction] = useActionState(handleWorkSubmission, initialState);
  const { user } = useUser();
  const firestore = useFirestore();
  const form = useForm({
    defaultValues: {
      submissionText: '',
    },
  });
  const { toast } = useToast();

  useEffect(() => {
    if (state.message) {
      if(state.error) {
        toast({
          title: "An error occurred",
          description: state.message,
          variant: 'destructive',
        });
      } else {
        // On successful analysis, save to Firestore
        if (user && firestore && !state.error && state.summary) {
          const workSubmissionsRef = collection(firestore, 'employees', user.uid, 'workSubmissions');
          const submissionData = {
            employeeId: user.uid,
            employeeName: user.displayName,
            submissionDate: new Date().toISOString(),
            details: form.getValues('submissionText'),
            summary: state.summary,
            tasks: state.tasks,
            taskCategory: state.tasks?.[0] || 'General',
          };
          addDocumentNonBlocking(workSubmissionsRef, submissionData);
          form.reset(); // Reset form after successful submission
        }
      }
    }
  }, [state, toast, user, firestore, form]);


  return (
    <Card className="glass-morphism h-full">
      <form action={formAction}>
        <CardHeader>
          <CardTitle>Daily Work Submission</CardTitle>
          <CardDescription>
            Detail your work for today. Our AI will automatically summarize and categorize your tasks.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Form {...form}>
            <FormField
              control={form.control}
              name="submissionText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Work Submission</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Finalized Q3 marketing report, debugged the user authentication flow, and held a sync meeting with the design team..."
                      className="min-h-[150px] resize-y"
                      {...field}
                      name="submissionText"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Form>
        </CardContent>
        <CardFooter className="flex justify-end">
          <SubmitButton />
        </CardFooter>
      </form>

      {state.summary && !state.error && (
        <div className="px-6 pb-6 pt-0">
          <Separator className="my-4" />
           <div className="flex items-center text-green-500 mb-4">
              <CheckCircle className="mr-2 h-5 w-5" />
              <p className="font-semibold">Submission analyzed and saved successfully!</p>
            </div>
          <div className="space-y-4">
            <h3 className="flex items-center text-lg font-semibold"><FileText className="mr-2 h-5 w-5 text-primary" /> AI Summary</h3>
            <p className="text-muted-foreground bg-secondary/50 p-3 rounded-md border border-border">
              {state.summary}
            </p>
            <h3 className="flex items-center text-lg font-semibold"><ListTree className="mr-2 h-5 w-5 text-primary" /> Categorized Tasks</h3>
            <div className="flex flex-wrap gap-2">
              {state.tasks?.map((task, index) => (
                <Badge key={index} variant="secondary" className="text-sm py-1 px-3">
                  <CheckCircle className="mr-2 h-4 w-4 text-green-400" />
                  {task}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
