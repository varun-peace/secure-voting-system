import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-image');

  return (
    <div className="flex flex-col">
      <section className="relative w-full h-[60vh] md:h-[70vh] flex items-center justify-center text-center text-white">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover"
            priority
            data-ai-hint={heroImage.imageHint}
          />
        )}
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 p-4 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tight text-shadow-lg">
            SecureVote: Your Voice, Protected.
          </h1>
          <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-shadow">
            Experience the future of voting with our secure, transparent, and
            accessible online platform. Built on trust and cutting-edge
            technology.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
              <Link href="/signup">Get Started <ArrowRight className="ml-2" /></Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 font-headline">
            Why Choose SecureVote?
          </h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6 bg-card rounded-lg shadow-md">
              <h3 className="text-xl font-bold mb-2 font-headline text-primary">
                Unmatched Security
              </h3>
              <p className="text-muted-foreground">
                With multi-factor authentication including face verification, your
                vote is yours and yours alone.
              </p>
            </div>
            <div className="p-6 bg-card rounded-lg shadow-md">
              <h3 className="text-xl font-bold mb-2 font-headline text-primary">
                Complete Transparency
              </h3>
              <p className="text-muted-foreground">
                Cast your vote with confidence and view real-time, tamper-proof
                results once the poll is closed.
              </p>
            </div>
            <div className="p-6 bg-card rounded-lg shadow-md">
              <h3 className="text-xl font-bold mb-2 font-headline text-primary">
                Accessible & Convenient
              </h3>
              <p className="text-muted-foreground">
                Vote from anywhere, at any time. Our platform is designed to be
                user-friendly and accessible to all.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-foreground text-background py-8">
          <div className="container mx-auto px-4 text-center text-sm">
              <p>&copy; {new Date().getFullYear()} SecureVote. All Rights Reserved.</p>
          </div>
      </footer>
    </div>
  );
}
