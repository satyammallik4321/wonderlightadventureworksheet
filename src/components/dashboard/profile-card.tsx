'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';
import { Edit } from 'lucide-react';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo, useState } from 'react';
import { EditProfileForm } from './edit-profile-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Skeleton } from '../ui/skeleton';

export function ProfileCard() {
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar-1');
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const employeeRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'employees', user.uid);
  }, [firestore, user]);

  const { data: employeeData, isLoading: isEmployeeLoading } = useDoc<{ 
    position: string, 
    department: string,
    profilePicture?: string 
  }>(employeeRef);
  
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const isLoading = isUserLoading || isEmployeeLoading;

  const employee = {
    name: user?.displayName || 'Loading...',
    position: employeeData?.position || 'Loading...',
    department: employeeData?.department || 'Loading...',
    photoURL: user?.photoURL || employeeData?.profilePicture,
  };

  return (
    <Card className="glass-morphism">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Employee Profile</CardTitle>
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" disabled={isLoading}>
              <Edit className="h-4 w-4"/>
              <span className="sr-only">Edit Profile</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
            </DialogHeader>
            <EditProfileForm 
              currentUser={user} 
              currentEmployeeData={employee}
              onSave={() => setIsEditDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="flex flex-col items-center text-center">
        {isLoading ? (
            <Skeleton className="h-20 w-20 rounded-full mb-4" />
        ) : employee.photoURL ? (
            <Image
              src={employee.photoURL}
              width={80}
              height={80}
              alt="Avatar"
              className="rounded-full border-2 border-primary mb-4"
            />
          ) : userAvatar && (
            <Image
              src={userAvatar.imageUrl}
              width={80}
              height={80}
              alt="Avatar"
              className="rounded-full border-2 border-primary mb-4"
              data-ai-hint={userAvatar.imageHint}
            />
        )}
        
        {isLoading ? <Skeleton className="h-6 w-32 mt-2" /> : <h3 className="text-xl font-bold">{employee.name}</h3>}
        {isLoading ? <Skeleton className="h-5 w-48 mt-1" /> : <p className="text-muted-foreground">{employee.position}</p>}
        {isLoading ? <Skeleton className="h-6 w-24 mt-2" /> : <Badge variant="secondary" className="mt-2">{employee.department}</Badge>}
        
      </CardContent>
    </Card>
  );
}
