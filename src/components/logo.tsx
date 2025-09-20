import { Vote } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 text-xl font-headline font-bold", className)}>
      <Vote className="h-6 w-6 text-primary" />
      <span>SecureVote</span>
    </Link>
  );
}
