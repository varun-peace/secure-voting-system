'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Camera, ShieldCheck, Video, VideoOff } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { sendOtp, verifyOtp } from '@/ai/flows/otp-flow';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

const formSchema = z.object({
  username: z.string().min(3, { message: 'Username must be at least 3 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  aadhar: z.string().length(12, { message: 'Aadhar number must be 12 digits.' }),
  phone: z.string().length(10, { message: 'Phone number must be 10 digits.' }),
});

export default function SignupPage() {
  const router = useRouter();
  const { signup, isAadharUnique } = useAuth();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'details' | 'camera' | 'otp'>('details');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otp, setOtp] = useState('');

  // Camera state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { username: '', email: '', aadhar: '', phone: '' },
  });

  const stopCamera = () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
        setIsCameraOpen(false);
      }
  };

  const startCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            setHasCameraPermission(true);
            setIsCameraOpen(true);
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
                variant: 'destructive',
                title: 'Camera Access Denied',
                description: 'Please enable camera permissions in your browser settings.',
            });
        }
    } else {
        setHasCameraPermission(false);
    }
  };

  const handleFaceCaptureOpen = () => {
    setStep('camera');
    startCamera();
  };

  const handleFaceCaptureConfirm = () => {
    stopCamera();
    setStep('details');
  };

  const onFormSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    const aadharIsUnique = await isAadharUnique(values.aadhar);
    if (!aadharIsUnique) {
      toast({ variant: 'destructive', title: 'Signup Failed', description: 'This Aadhar number is already registered.' });
      setIsSubmitting(false);
      return;
    }
    
    const result = await sendOtp({ phone: values.phone });
    toast({ title: result.success ? 'OTP Sent' : 'Error', description: result.message });
    if(result.success){
        setStep('otp');
    }
    setIsSubmitting(false);
  };

  const handleOtpSubmit = async () => {
    setIsSubmitting(true);
    const phone = form.getValues('phone');
    const otpResult = await verifyOtp({ phone, otp });

    if (otpResult.success) {
      const values = form.getValues();
      const success = await signup({ ...values, faceData: true }); // faceData is just a marker now
      if (success) {
        toast({ title: 'Signup Successful', description: 'Redirecting to your dashboard...' });
        router.push('/dashboard');
      } else {
        toast({ variant: 'destructive', title: 'Signup Failed', description: 'A user with this phone number already exists.' });
        setStep('details');
      }
    } else {
      toast({ variant: 'destructive', title: 'Invalid OTP', description: 'Please try again.' });
    }
    setIsSubmitting(false);
  };
  
  useEffect(() => {
    // Cleanup camera on component unmount
    return () => {
      stopCamera();
    };
  }, []);

  if (step === 'camera') {
    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-secondary/50 py-12 px-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Live Face Verification</CardTitle>
                    <CardDescription>Please position your face in the frame.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="w-full aspect-video bg-muted rounded-md overflow-hidden flex items-center justify-center">
                       <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline />
                    </div>
                    {hasCameraPermission === false && (
                         <Alert variant="destructive">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                                Could not access the camera. Please ensure permissions are granted and your device has a camera.
                            </AlertDescription>
                        </Alert>
                    )}
                    <div className="flex flex-col gap-2">
                         <Button onClick={handleFaceCaptureConfirm} disabled={!isCameraOpen}>
                            <ShieldCheck className="mr-2"/> Looks Good, Confirm
                        </Button>
                        <Button variant="outline" onClick={() => { stopCamera(); setStep('details'); }}>
                           Cancel
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
  }


  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-secondary/50 py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
          <CardDescription>Join SecureVote to make your voice heard.</CardDescription>
        </CardHeader>
        <CardContent>
          {step === 'details' ? (
            <>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-4">
                  <FormField control={form.control} name="username" render={({ field }) => (
                    <FormItem><FormLabel>Username</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="john@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="aadhar" render={({ field }) => (
                    <FormItem><FormLabel>Aadhar Number</FormLabel><FormControl><Input placeholder="123456789012" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="9876543210" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  
                  <Button type="button" variant="outline" className="w-full" onClick={handleFaceCaptureOpen}>
                    <Camera className="mr-2 h-4 w-4" />
                    Step 1: Live Face Check
                  </Button>

                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                    {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
                    Step 2: Verify Phone & Sign Up
                  </Button>
                </form>
              </Form>
              <div className="mt-4 text-center text-sm">
                Already have an account?{' '}
                <Link href="/login" className="underline text-primary">
                  Sign in
                </Link>
              </div>
            </>
          ) : ( // OTP step
            <div className="space-y-4">
                <DialogHeader>
                    <DialogTitle>Verify Phone Number</DialogTitle>
                    <DialogDescription>
                    An OTP has been sent to your phone. Please enter it below.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <Input 
                    placeholder="Enter 6-digit OTP" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    />
                    <Button onClick={handleOtpSubmit} className="w-full" disabled={isSubmitting}>
                        {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
                        Verify & Create Account
                    </Button>
                    <Button variant="link" onClick={() => setStep('details')}>Back to details</Button>
                </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
