
'use client';
import { useUser } from "@/firebase";

export function WelcomeHeader() {
  const { user } = useUser();
  const employeeName = user?.displayName?.split(' ')[0] || "there";

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Welcome back, {employeeName}</h1>
      <p className="text-muted-foreground">Here's your portal at a glance. Let's make today productive.</p>
    </div>
  );
}

    