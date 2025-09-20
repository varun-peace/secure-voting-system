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
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Shield } from 'lucide-react';
import { useState } from 'react';
import { sendOtp, verifyOtp } from '@/ai/flows/otp-flow';

const phoneSchema = z.object({
  phone: z.string().length(10, { message: 'Phone number must be 10 digits.' }),
});

const otpSchema = z.object({
  otp: z.string().length(6, { message: 'OTP must be 6 digits.' }),
});

function LoginForm({ isAdmin = false }: { isAdmin?: boolean }) {
  const router = useRouter();
  const { login, adminLogin } = useAuth();
  const { toast } = useToast();
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: isAdmin ? '0000000000' : '' },
  });

  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  const handleSendOtp = async ({ phone }: z.infer<typeof phoneSchema>) => {
    setIsSubmitting(true);
    setPhoneNumber(phone);
    if(isAdmin) {
      // For admin, we just switch to the password form
      setIsOtpSent(true);
    } else {
      const result = await sendOtp({ phone });
      toast({ title: result.success ? 'OTP Sent' : 'Error', description: result.message });
      if (result.success) {
        setIsOtpSent(true);
      }
    }
    setIsSubmitting(false);
  };

  const handleVerifyOtp = async ({ otp }: z.infer<typeof otpSchema>) => {
    setIsSubmitting(true);
    const result = await verifyOtp({ phone: phoneNumber, otp });
    if(result.success) {
      const user = await login(phoneNumber);
       if (user) {
        toast({ title: 'Login Successful', description: `Welcome, ${user.username}! Redirecting...` });
        router.push('/dashboard');
      } else {
        toast({ variant: 'destructive', title: 'Login Failed', description: 'User not found. Please sign up.' });
      }
    } else {
       toast({ variant: 'destructive', title: 'Login Failed', description: result.message });
    }
    setIsSubmitting(false);
  };

  const handleAdminLogin = async () => {
    setIsSubmitting(true);
    // In a real app, you'd use a secure password, not the OTP value. This is for simulation.
    const password = otpForm.getValues('otp'); 
    const user = await adminLogin(phoneNumber, password);
    if (user) {
      toast({ title: 'Admin Login Successful', description: 'Redirecting to Admin Panel...' });
      router.push('/admin');
    } else {
      toast({ variant: 'destructive', title: 'Admin Login Failed', description: 'Invalid credentials.' });
    }
    setIsSubmitting(false);
  }

  return (
    <Card className="w-full max-w-sm border-none shadow-none">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-headline flex items-center justify-center gap-2">
          {isAdmin ? <Shield /> : <User />}
          {isAdmin ? 'Admin Sign In' : 'User Sign In'}
        </CardTitle>
        <CardDescription>
          {isOtpSent 
            ? `Enter the ${isAdmin ? 'password' : 'OTP sent'} to your phone.`
            : `Enter your phone number to ${isAdmin ? 'log in' : 'get an OTP'}.`
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!isOtpSent ? (
          <Form {...phoneForm}>
            <form onSubmit={phoneForm.handleSubmit(handleSendOtp)} className="space-y-4">
              <FormField
                control={phoneForm.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder={isAdmin ? '0000000000' : '9876543210'} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
                {isAdmin ? 'Proceed' : 'Send OTP'}
              </Button>
            </form>
          </Form>
        ) : (
          <Form {...otpForm}>
            <form onSubmit={otpForm.handleSubmit(isAdmin ? handleAdminLogin : handleVerifyOtp)} className="space-y-4">
              <FormField
                control={otpForm.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isAdmin ? 'Password' : 'One-Time Password'}</FormLabel>
                    <FormControl>
                       <Input type={isAdmin ? "password" : "text"} placeholder={isAdmin ? "••••••••" : "123456"} {...field} maxLength={isAdmin ? undefined : 6}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
                Sign In
              </Button>
            </form>
          </Form>
        )}
        {!isAdmin && (
          <div className="mt-4 text-center text-sm">
            Don't have an account?{' '}
            <Link href="/signup" className="underline text-primary">
              Sign up
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-10rem)] bg-secondary/50 p-4">
      <Tabs defaultValue="user" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="user">User</TabsTrigger>
          <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
        <TabsContent value="user">
          <Card>
            <CardContent className="p-0">
              <LoginForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="admin">
           <Card>
            <CardContent className="p-0">
              <LoginForm isAdmin={true}/>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
