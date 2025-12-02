'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collectionGroup, query, orderBy, limit } from "firebase/firestore";
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from "../ui/skeleton";

export function MonitoringPanel() {
  const firestore = useFirestore();
  const workSubmissionsRef = useMemoFirebase(() => 
    firestore 
      ? query(
          collectionGroup(firestore, 'workSubmissions'), 
          orderBy('submissionDate', 'desc'), 
          limit(20)
        ) 
      : null,
    [firestore]
  );
  
  const { data: submissions, isLoading } = useCollection(workSubmissionsRef);

  return (
    <Card className="glass-morphism">
      <CardHeader>
        <CardTitle>Activity Feed</CardTitle>
        <CardDescription>
          Real-time feed of work submissions and attendance.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="space-y-6">
            {isLoading && Array.from({ length: 5 }).map((_, index) => (
               <div key={index} className="space-y-2">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-48" />
                  </div>
                  <div className="text-right space-y-2">
                     <Skeleton className="h-4 w-12" />
                     <Skeleton className="h-6 w-16" />
                  </div>
                </div>
                {index < 4 && <Separator className="mt-4" />}
              </div>
            ))}
            {submissions?.map((sub, index) => (
              <div key={sub.id} className="space-y-2">
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={`https://picsum.photos/seed/user${index + 1}/40/40`} />
                    <AvatarFallback>{sub.employeeName?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{sub.employeeName || 'Unknown User'}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">{sub.summary || sub.details}</p>
                  </div>
                  <div className="text-right">
                     <p className="text-xs text-muted-foreground">
                       {sub.submissionDate ? formatDistanceToNow(new Date(sub.submissionDate), { addSuffix: true }) : 'just now'}
                     </p>
                     <Badge variant={'secondary'} className="mt-1">Pending</Badge>
                  </div>
                </div>
                {index < submissions.length -1 && <Separator className="mt-4" />}
              </div>
            ))}
            {!isLoading && submissions?.length === 0 && (
              <div className="text-center text-muted-foreground py-10">
                No work submissions yet.
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
