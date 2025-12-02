'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlayCircle, PauseCircle } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartTooltipContent, ChartContainer, ChartConfig } from '@/components/ui/chart';
import { addDocumentNonBlocking, useCollection, useFirestore, useUser, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, serverTimestamp, doc, getDocs, limit, orderBy } from 'firebase/firestore';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

const chartConfig = {
  hours: {
    label: 'Hours',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export function AttendanceTracker() {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [weeklyData, setWeeklyData] = useState<{ day: string, hours: number }[]>([]);

  const { user } = useUser();
  const firestore = useFirestore();

  const attendanceCollectionRef = useMemoFirebase(() =>
    (user && firestore) ? collection(firestore, 'employees', user.uid, 'attendanceRecords') : null,
    [user, firestore]
  );
  
  // Fetch today's record to see if user is clocked in
  useEffect(() => {
    if (!attendanceCollectionRef) return;
    const today = new Date();
    const startOfToday = startOfDay(today);

    const q = query(
      attendanceCollectionRef, 
      where('clockInTime', '>=', startOfToday),
      orderBy('clockInTime', 'desc'),
      limit(1)
    );
    
    getDocs(q).then(snapshot => {
      if (!snapshot.empty) {
        const todayRecord = snapshot.docs[0].data();
        if (todayRecord.clockInTime && !todayRecord.clockOutTime) {
          setIsClockedIn(true);
          setCurrentRecordId(snapshot.docs[0].id);
        }
      }
    });
  }, [attendanceCollectionRef]);

  // Fetch last 7 days of attendance
  const [sevenDaysAgo, setSevenDaysAgo] = useState<Date | null>(null);

  useEffect(() => {
    // This code now runs only on the client
    setSevenDaysAgo(subDays(new Date(), 6));
  }, []);

  const weeklyQuery = useMemoFirebase(() => 
    attendanceCollectionRef && sevenDaysAgo ? query(attendanceCollectionRef, where('date', '>=', startOfDay(sevenDaysAgo))) : null
  , [attendanceCollectionRef, sevenDaysAgo]);
  
  const { data: weeklyRecords } = useCollection(weeklyQuery);

  useEffect(() => {
    if (!weeklyRecords) return;
    
    const processData = () => {
      const days = Array.from({ length: 7 }).map((_, i) => {
        const d = subDays(new Date(), i);
        return format(d, 'eee');
      }).reverse();

      const data = days.map(day => ({ day, hours: 0 }));

      weeklyRecords?.forEach(record => {
        if (record.clockInTime && record.clockOutTime) {
          const clockInDate = record.clockInTime.toDate ? record.clockInTime.toDate() : new Date(record.clockInTime);
          const clockOutDate = record.clockOutTime.toDate ? record.clockOutTime.toDate() : new Date(record.clockOutTime);

          const dayStr = format(clockInDate, 'eee');
          const dayData = data.find(d => d.day === dayStr);
          if (dayData) {
            const hours = (clockOutDate.getTime() - clockInDate.getTime()) / (1000 * 60 * 60);
            dayData.hours += hours;
          }
        }
      });
      setWeeklyData(data);
    }
    processData();
  }, [weeklyRecords]);


  const handleClockIn = () => {
    if (!attendanceCollectionRef) return;
    const newRecord = {
      employeeId: user?.uid,
      date: serverTimestamp(),
      clockInTime: serverTimestamp(),
    };
    addDocumentNonBlocking(attendanceCollectionRef, newRecord).then(docRef => {
      if (docRef) {
        setIsClockedIn(true);
        setCurrentRecordId(docRef.id);
      }
    });
  };

  const handleClockOut = () => {
    if (!firestore || !user || !currentRecordId) return;
    const recordRef = doc(firestore, 'employees', user.uid, 'attendanceRecords', currentRecordId);
    updateDocumentNonBlocking(recordRef, { clockOutTime: serverTimestamp() });
    setIsClockedIn(false);
    setCurrentRecordId(null);
  };
  
  const handleToggleClock = () => {
    if (isClockedIn) {
      handleClockOut();
    } else {
      handleClockIn();
    }
  };

  return (
    <Card className="glass-morphism">
      <CardHeader>
        <CardTitle>Live Attendance</CardTitle>
        <CardDescription>Your weekly work hours summary.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className={`w-4 h-4 rounded-full ${isClockedIn ? 'bg-green-500' : 'bg-red-500'}`} />
              <div className={`absolute top-0 left-0 w-4 h-4 rounded-full ${isClockedIn ? 'bg-green-500' : 'bg-red-500'} animate-ping`} />
            </div>
            <span className="font-medium">{isClockedIn ? 'Clocked In' : 'Clocked Out'}</span>
          </div>
          <Button size="sm" variant={isClockedIn ? 'destructive' : 'default'} onClick={handleToggleClock}>
            {isClockedIn ? (
              <>
                <PauseCircle className="mr-2 h-4 w-4" /> Clock Out
              </>
            ) : (
              <>
                <PlayCircle className="mr-2 h-4 w-4" /> Clock In
              </>
            )}
          </Button>
        </div>

        <div className="h-[150px] w-full">
          <ChartContainer config={chartConfig} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 5, right: 5, left: -20, bottom: -10 }}>
                <XAxis
                  dataKey="day"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}h`}
                />
                <Tooltip
                  cursor={{ fill: 'hsla(var(--primary) / 0.1)' }}
                  content={<ChartTooltipContent />}
                />
                <Bar dataKey="hours" fill="var(--color-hours)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
