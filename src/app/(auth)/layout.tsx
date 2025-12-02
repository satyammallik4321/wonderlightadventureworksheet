
import Link from 'next/link';
import Image from 'next/image';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#ffffff1a_1px,transparent_1px)] [background-size:32px_32px]"></div>
       <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-lg font-semibold text-foreground">
        <Image src="https://img.sanishtech.com/u/df553b62bca4daddda3b0571ba4c130f.png" width={24} height={24} alt="Logo" />
        <span>WonderlightAdventure</span>
      </Link>
      <div className="w-full max-w-md p-4">{children}</div>
    </div>
  );
}
