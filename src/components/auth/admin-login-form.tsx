
'use client';

import Link from 'next/link';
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth, useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { initiateEmailSignIn } from '@/firebase/non-blocking-login';
import { doc } from 'firebase/firestore';
import Image from 'next/image';

const formSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

export function AdminLoginForm() {
  const auth = useAuth();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const employeeDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'employees', user.uid);
  }, [user, firestore]);

  const { data: employeeData, isLoading: isEmployeeLoading } = useDoc(employeeDocRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    // Wait until both user and employee data loading is complete
    if (!isUserLoading && !isEmployeeLoading) {
      if (user) {
        // If user is logged in, check their role
        if (employeeData?.roleId === 'admin') {
          router.push('/admin');
        } else {
          // If a non-admin user is already logged in, send them to the regular dashboard
          router.push('/dashboard');
        }
      }
      // If user is not logged in, do nothing and show the login form.
    }
  }, [user, isUserLoading, employeeData, isEmployeeLoading, router]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    initiateEmailSignIn(auth, values.email, values.password);
  }

  // Show a loader while checking auth state or employee role
  const showLoader = isUserLoading || (user && isEmployeeLoading);

  if (showLoader) {
    return (
       <div className="relative flex flex-col items-center gap-4">
            <div className="absolute inset-0 bg-primary/20 rounded-full animate-pulse blur-3xl -z-10"></div>
            <Image
              src="https://img.sanishtech.com/u/df553b62bca4daddda3b0571ba4c130f.png"
              width={64}
              height={64}
              alt="Logo"
              className="animate-pulse"
            />
             <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-primary"></div>
        </div>
    );
  }

  // If a user is logged in, they will be redirected by the useEffect hook.
  // This form should only be rendered for users who are not logged in.
  if (user) {
     return (
       <div className="relative flex flex-col items-center gap-4">
            <div className="absolute inset-0 bg-primary/20 rounded-full animate-pulse blur-3xl -z-10"></div>
            <Image
              src="https://img.sanishtech.com/u/df553b62bca4daddda3b0571ba4c130f.png"
              width={64}
              height={64}
              alt="Logo"
              className="animate-pulse"
            />
             <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-primary"></div>
        </div>
    );
  }

  return (
    <Card className="glass-morphism">
      <CardHeader>
        <CardTitle>Admin Login</CardTitle>
        <CardDescription>Enter your admin credentials to access the control panel.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="admin@acme.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">Sign In</Button>
          </form>
        </Form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Not an admin?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Go to employee login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
