
import { AttendanceTracker } from "@/components/dashboard/attendance-tracker";
import { ProfileCard } from "@/components/dashboard/profile-card";
import { WelcomeHeader } from "@/components/dashboard/welcome-header";
import { WorkSubmission } from "@/components/dashboard/work-submission";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <WelcomeHeader />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <WorkSubmission />
        </div>
        <div className="space-y-6">
          <AttendanceTracker />
          <ProfileCard />
        </div>
      </div>
    </div>
  );
}
