'use client';

import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { polls } from "@/lib/mock-data";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Frown, PartyPopper, Vote as VoteIcon } from "lucide-react";
import Link from "next/link";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Poll } from "@/lib/definitions";

const VoteFormSchema = z.object({
  option: z.string({
    required_error: "You need to select an option.",
  }),
})

function VotingCard({ poll }: { poll: Poll }) {
    const { castVote, hasVotedForPoll } = useAuth();
    const { toast } = useToast();
    const hasVoted = hasVotedForPoll(poll.id);

    const form = useForm<z.infer<typeof VoteFormSchema>>({
      resolver: zodResolver(VoteFormSchema),
    });

    function onSubmit(data: z.infer<typeof VoteFormSchema>) {
      if (!poll) return;
      const selectedOption = poll.options.find(opt => opt.id === data.option);
      
      if (selectedOption) {
          selectedOption.votes++;
      }
      castVote(poll.id);
      toast({
          title: "Vote Cast Successfully!",
          description: "Thank you for your participation.",
      });
      form.reset();
    }

    if (hasVoted) {
      return (
        <Card className="w-full max-w-2xl mx-auto bg-muted">
            <CardHeader>
                <CardTitle>{poll.title}</CardTitle>
                <CardDescription>You have already voted in this poll.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 text-center">
                <PartyPopper className="h-12 w-12 text-primary" />
                <p>Your vote has been recorded. You can view results after the poll closes.</p>
                <Button asChild size="sm" variant="outline"><Link href="/results">View Other Results</Link></Button>
            </CardContent>
        </Card>
      );
    }

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>{poll.title}</CardTitle>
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
                                            {poll.options.map(option => (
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
    );
}


export default function VotePage() {
    const { user, isFaceVerified } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    
    const activePolls = polls.filter(p => p.isActive && !p.isClosed);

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


    return (
        <ProtectedRoute>
            <div className="container mx-auto p-4 md:p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold font-headline flex items-center gap-2"><VoteIcon /> Voting Booth</h1>
                    <p className="text-muted-foreground">Select an option below to cast your vote in the active polls.</p>
                </header>

                <div className="space-y-8">
                    {activePolls.length > 0 ? (
                        activePolls.map(poll => <VotingCard key={poll.id} poll={poll} />)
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
            </div>
        </ProtectedRoute>
    );
}
