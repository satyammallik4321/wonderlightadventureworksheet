'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useFirestore, useUser } from '@/firebase';
import { User } from 'firebase/auth';
import { updateUserProfileAndEmployeeDoc } from '@/firebase/non-blocking-updates';
import { doc } from 'firebase/firestore';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  position: z.string().min(2, { message: 'Position must be at least 2 characters.' }),
  department: z.string().min(2, { message: 'Department must be at least 2 characters.' }),
  photoURL: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
});

interface EditProfileFormProps {
  currentUser: User | null;
  currentEmployeeData: {
    name: string;
    position: string;
    department: string;
    photoURL?: string;
  };
  onSave: () => void;
}

export function EditProfileForm({ currentUser, currentEmployeeData, onSave }: EditProfileFormProps) {
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: currentEmployeeData.name || '',
      position: currentEmployeeData.position || '',
      department: currentEmployeeData.department || '',
      photoURL: currentEmployeeData.photoURL || '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!currentUser || !firestore) return;

    const employeeDocRef = doc(firestore, 'employees', currentUser.uid);
    
    updateUserProfileAndEmployeeDoc(
      currentUser,
      employeeDocRef,
      { displayName: values.name, photoURL: values.photoURL || null },
      { 
        position: values.position, 
        department: values.department,
        profilePicture: values.photoURL || null,
        firstName: values.name.split(' ')[0] || '',
        lastName: values.name.split(' ').slice(1).join(' ') || '',
      }
    );
    onSave();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="position"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Position</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Software Engineer" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="department"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Department</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Technology" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="photoURL"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Profile Picture URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/image.png" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </Form>
  );
}
