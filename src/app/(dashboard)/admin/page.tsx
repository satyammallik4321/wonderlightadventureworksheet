
'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmployeeTable } from "@/components/admin/employee-table";
import { ConfigPanel } from "@/components/admin/config-panel";
import { MonitoringPanel } from "@/components/admin/monitoring-panel";
import { Users, LayoutTemplate, Activity } from "lucide-react";
import { useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from 'next/image';

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const employeeDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'employees', user.uid);
  }, [user, firestore]);

  const { data: employeeData, isLoading: isEmployeeLoading } = useDoc(employeeDocRef);

  useEffect(() => {
    if (!isUserLoading && !isEmployeeLoading) {
      if (!user) {
        router.push('/admin/login');
      } else if (employeeData?.roleId !== 'admin') {
        router.push('/dashboard');
      }
    }
  }, [user, isUserLoading, employeeData, isEmployeeLoading, router]);

  const isLoading = isUserLoading || isEmployeeLoading;

  if (isLoading || !user || employeeData?.roleId !== 'admin') {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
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
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Control Panel</h1>
        <p className="text-muted-foreground">Manage employees, configure the website, and monitor activity.</p>
      </div>

      <Tabs defaultValue="employees" className="w-full">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3">
          <TabsTrigger value="employees">
            <Users className="mr-2 h-4 w-4" />
            Employee Management
          </TabsTrigger>
          <TabsTrigger value="config">
            <LayoutTemplate className="mr-2 h-4 w-4" />
            Website Configuration
          </TabsTrigger>
          <TabsTrigger value="monitoring">
            <Activity className="mr-2 h-4 w-4" />
            Attendance & Work
          </TabsTrigger>
        </TabsList>
        <TabsContent value="employees" className="mt-6">
          <EmployeeTable />
        </TabsContent>
        <TabsContent value="config" className="mt-6">
          <ConfigPanel />
        </TabsContent>
        <TabsContent value="monitoring" className="mt-6">
          <MonitoringPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
