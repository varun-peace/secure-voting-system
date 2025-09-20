'use client';

import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { polls } from "@/lib/mock-data";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Frown, PartyPopper, Vote as VoteIcon } from "lucide-react";
import Link from "next/link";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const VoteFormSchema = z.object({
  option: z.string({
    required_error: "You need to select an option.",
  }),
})

export default function VotePage() {
    const { user, isFaceVerified, hasVoted, castVote } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    
    const activePoll = polls.find(p => p.isActive && !p.isClosed);

    const form = useForm<z.infer<typeof VoteFormSchema>>({
      resolver: zodResolver(VoteFormSchema),
    })

    useEffect(() => {
        if (user && !isFaceVerified) {
            toast({
                variant: 'destructive',
                title: 'Verification Required',
                description: 'Please complete face verification first.',
            });
            router.push('/verify-face');
        }
    }, [user, isFaceVerified, router, toast]);

    function onSubmit(data: z.infer<typeof VoteFormSchema>) {
      if (!activePoll) return;
      const selectedOption = activePoll.options.find(opt => opt.id === data.option);
      
      // In a real app, this would be a server action.
      // Here, we just increment the vote count in the mock data.
      if (selectedOption) {
          selectedOption.votes++;
      }
      castVote();
      toast({
          title: "Vote Cast Successfully!",
          description: "Thank you for your participation.",
      });
    }

    if (hasVoted) {
      return (
        <ProtectedRoute>
          <div className="flex items-center justify-center min-h-[calc(100vh-10rem)] bg-secondary/50 p-4">
              <Card className="w-full max-w-md text-center">
                  <CardHeader>
                      <CardTitle className="text-2xl font-headline">Thank You for Voting!</CardTitle>
                      <CardDescription>Your vote has been recorded.</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center gap-6">
                      <PartyPopper className="h-16 w-16 text-primary" />
                      <p>You can view the poll results after the voting period ends.</p>
                      <Button asChild><Link href="/results">View Results</Link></Button>
                  </CardContent>
              </Card>
          </div>
        </ProtectedRoute>
      )
    }

    return (
        <ProtectedRoute>
            <div className="container mx-auto p-4 md:p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold font-headline flex items-center gap-2"><VoteIcon /> Voting Booth</h1>
                    <p className="text-muted-foreground">Select an option below to cast your vote.</p>
                </header>

                {activePoll ? (
                    <Card className="w-full max-w-2xl mx-auto">
                        <CardHeader>
                            <CardTitle>{activePoll.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                    <FormField
                                        control={form.control}
                                        name="option"
                                        render={({ field }) => (
                                            <FormItem className="space-y-3">
                                                <FormControl>
                                                    <RadioGroup
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                        className="flex flex-col space-y-2"
                                                    >
                                                        {activePoll.options.map(option => (
                                                            <FormItem key={option.id} className="flex items-center space-x-3 space-y-0 rounded-md border p-4 hover:bg-accent/50 has-[[data-state=checked]]:bg-accent/80 transition-colors">
                                                                <FormControl>
                                                                    <RadioGroupItem value={option.id} />
                                                                </FormControl>
                                                                <Label className="font-normal text-base cursor-pointer flex-1" htmlFor={option.id}>
                                                                    {option.text}
                                                                </Label>
                                                            </FormItem>
                                                        ))}
                                                    </RadioGroup>
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <Button type="submit" size="lg" className="w-full">Submit Vote</Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="w-full max-w-md mx-auto text-center">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-2"><Frown /> No Active Polls</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">There are currently no active polls. Please check back later.</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </ProtectedRoute>
    );
}
