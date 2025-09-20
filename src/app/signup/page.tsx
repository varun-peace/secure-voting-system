'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Camera, ShieldCheck } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

const formSchema = z.object({
  username: z.string().min(3, { message: 'Username must be at least 3 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  aadhar: z.string().length(12, { message: 'Aadhar number must be 12 digits.' }),
  phone: z.string().length(10, { message: 'Phone number must be 10 digits.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const { toast } = useToast();
  const [faceDataCaptured, setFaceDataCaptured] = useState(false);
  const [isOtpDialogOpen, setIsOtpDialogOpen] = useState(false);
  const [otp, setOtp] = useState('');
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '', email: '', aadhar: '', phone: '', password: '',
    },
  });

  const handleFaceCapture = () => {
    // Simulate face capture
    toast({ title: 'Capturing face data...', description: 'Please look at the camera.' });
    setTimeout(() => {
      setFaceDataCaptured(true);
      toast({ title: 'Success!', description: 'Face data captured successfully.' });
    }, 2000);
  };

  const onFormSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!faceDataCaptured) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please capture face data before signing up.' });
      return;
    }
    // Simulate OTP sending
    setIsOtpDialogOpen(true);
  };

  const handleOtpSubmit = async () => {
    if (otp === '123456') { // Dummy OTP
      setIsOtpDialogOpen(false);
      const values = form.getValues();
      const success = await signup({ ...values, faceData: true });
      if (success) {
        toast({ title: 'Signup Successful', description: 'Redirecting to your dashboard...' });
        router.push('/dashboard');
      } else {
        toast({ variant: 'destructive', title: 'Signup Failed', description: 'An error occurred.' });
      }
    } else {
      toast({ variant: 'destructive', title: 'Invalid OTP', description: 'Please try again.' });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-secondary/50 py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
          <CardDescription>Join SecureVote to make your voice heard.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-4">
              <FormField control={form.control} name="username" render={({ field }) => (
                <FormItem><FormLabel>Username</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="john@example.com" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="aadhar" render={({ field }) => (
                <FormItem><FormLabel>Aadhar Number</FormLabel><FormControl><Input placeholder="1234 5678 9012" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="9876543210" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              
              <Button type="button" variant={faceDataCaptured ? "secondary" : "outline"} className="w-full" onClick={handleFaceCapture} disabled={faceDataCaptured}>
                {faceDataCaptured ? <ShieldCheck className="mr-2 h-4 w-4" /> : <Camera className="mr-2 h-4 w-4" />}
                {faceDataCaptured ? 'Face Data Captured' : 'Capture Face Data'}
              </Button>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
                Sign Up
              </Button>
            </form>
          </Form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/login" className="underline text-primary">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isOtpDialogOpen} onOpenChange={setIsOtpDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify Phone Number</DialogTitle>
            <DialogDescription>
              An OTP has been sent to your phone. Please enter it below. (Hint: use 123456)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input 
              placeholder="Enter 6-digit OTP" 
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
            />
            <Button onClick={handleOtpSubmit} className="w-full">Verify OTP</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
