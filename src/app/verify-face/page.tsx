'use client';

import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Camera, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function VerifyFacePage() {
    const [isVerifying, setIsVerifying] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const { verifyFace } = useAuth();
    const { toast } = useToast();
    const router = useRouter();

    const handleVerification = () => {
        setIsVerifying(true);
        toast({
            title: 'Verifying Identity',
            description: 'Please hold still while we scan your face.',
        });

        setTimeout(() => {
            setIsVerifying(false);
            setIsVerified(true);
            verifyFace();
            toast({
                title: 'Verification Successful!',
                description: 'You can now proceed to vote.',
            });
            setTimeout(() => router.push('/vote'), 1500);
        }, 3000);
    };

    return (
        <ProtectedRoute>
            <div className="flex items-center justify-center min-h-[calc(100vh-10rem)] bg-secondary/50 p-4">
                <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <CardTitle className="text-2xl font-headline">Face Verification Required</CardTitle>
                        <CardDescription>For security, please verify your identity before voting.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-6">
                        <div className="p-6 bg-muted rounded-full">
                            {isVerifying ? (
                                <Spinner className="h-16 w-16 text-primary" />
                            ) : isVerified ? (
                                <ShieldCheck className="h-16 w-16 text-green-500" />
                            ) : (
                                <Camera className="h-16 w-16 text-muted-foreground" />
                            )}
                        </div>

                        {isVerified ? (
                             <p className="text-lg font-medium text-green-600">Verification Complete! Redirecting...</p>
                        ) : (
                            <Button
                                size="lg"
                                className="w-full"
                                onClick={handleVerification}
                                disabled={isVerifying}
                            >
                                {isVerifying && <Spinner className="mr-2 h-4 w-4" />}
                                Start Verification
                            </Button>
                        )}

                        <p className="text-xs text-muted-foreground">
                            This step ensures that only you can cast your vote.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </ProtectedRoute>
    );
}
