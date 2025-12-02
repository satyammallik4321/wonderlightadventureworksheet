
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { MoveRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import SplitText from '@/components/ui/SplitText';
import ElectricBorder from '@/components/ui/electric-border';

type Particle = {
  id: number;
  style: {
    width: string;
    height: string;
    top: string;
    left: string;
    animation: string;
    animationDelay: string;
  };
};

export default function Home() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const generateParticles = () => {
      return Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        style: {
          width: `${Math.random() * 3 + 1}px`,
          height: `${Math.random() * 3 + 1}px`,
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          animation: `float ${Math.random() * 10 + 5}s ease-in-out infinite`,
          animationDelay: `${Math.random() * 5}s`,
        },
      }));
    };
    setParticles(generateParticles());
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-background overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-transparent to-background"></div>
        <div className="absolute inset-0 animate-pulse">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute bg-primary/20 rounded-full"
              style={particle.style}
            ></div>
          ))}
        </div>
      </div>
      <main className="z-10 flex flex-col items-center justify-center text-center p-4">
        <div className="relative mb-4">
          <div className="absolute inset-0 bg-primary/30 rounded-full animate-pulse blur-3xl"></div>
          <Image
            src="https://img.sanishtech.com/u/df553b62bca4daddda3b0571ba4c130f.png"
            width={80}
            height={80}
            alt="Logo"
            className="mx-auto relative z-10"
          />
        </div>
        <div className="relative mb-8 flex items-center justify-center">
           <div className="absolute w-48 h-48 bg-primary/30 rounded-full animate-pulse blur-2xl"></div>
           <div className="absolute w-32 h-32 bg-accent/30 rounded-full animate-pulse blur-2xl animation-delay-2000"></div>
          <SplitText
            text="WonderlightAdventure"
            tag="h1"
            className="text-4xl sm:text-5xl md:text-7xl font-bold text-foreground tracking-tighter relative"
          />
        </div>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          employs work submit and attendance
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-6">
          <ElectricBorder color="hsl(var(--primary))" style={{ borderRadius: 'var(--radius)' }}>
            <Button asChild size="lg" className="group w-full sm:w-auto cursor-target">
              <Link href="/login">
                Login to Your Portal <MoveRight className="ml-2 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </ElectricBorder>
          <ElectricBorder color="hsl(var(--secondary-foreground))" style={{ borderRadius: 'var(--radius)' }}>
            <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto cursor-target">
              <Link href="/signup">Create Account</Link>
            </Button>
          </ElectricBorder>
           <ElectricBorder color="hsl(var(--muted-foreground))" style={{ borderRadius: 'var(--radius)' }}>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto cursor-target">
              <Link href="/admin/login">Admin Panel</Link>
            </Button>
          </ElectricBorder>
        </div>
      </main>

      <style jsx>{`
        @keyframes float {
          0% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-20px) translateX(15px); }
          100% { transform: translateY(0px) translateX(0px); }
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
}
