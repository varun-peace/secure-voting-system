'use client';

import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";
import { ArrowRight, BarChart3, FileWarning, Vote } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
    const { user, isFaceVerified } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (user && !isFaceVerified) {
        router.push('/verify-face');
      }
    }, [user, isFaceVerified, router]);

    return (
        <ProtectedRoute>
            <div className="container mx-auto p-4 md:p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold font-headline">Welcome, {user?.username}!</h1>
                    <p className="text-muted-foreground">Here's a quick overview of your SecureVote access.</p>
                </header>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Card className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Vote className="text-primary"/> Go to Voting</CardTitle>
                            <CardDescription>Cast your vote in the active polls. Your participation matters.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow flex items-end">
                            <Button asChild className="w-full">
                                <Link href="/vote">Cast Your Vote <ArrowRight className="ml-2 h-4 w-4"/></Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><BarChart3 className="text-accent"/> View Results</CardTitle>
                            <CardDescription>Check the results of concluded polls and see the outcomes.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow flex items-end">
                            <Button asChild variant="secondary" className="w-full">
                                <Link href="/results">See Poll Results</Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><FileWarning className="text-destructive"/> File a Complaint</CardTitle>
                            <CardDescription>Encountered an issue? Let us know so we can improve.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow flex items-end">
                            <Button asChild variant="outline" className="w-full">
                                <Link href="/complaints">Submit a Complaint</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </ProtectedRoute>
    );
}
