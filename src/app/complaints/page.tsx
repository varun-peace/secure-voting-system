'use client';

import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { complaints } from "@/lib/mock-data";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileWarning } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const complaintSchema = z.object({
  complaint: z.string().min(10, { message: "Complaint must be at least 10 characters long." }).max(500, { message: "Complaint cannot exceed 500 characters." }),
});

export default function ComplaintsPage() {
    const { user } = useAuth();
    const { toast } = useToast();

    const form = useForm<z.infer<typeof complaintSchema>>({
        resolver: zodResolver(complaintSchema),
        defaultValues: {
            complaint: "",
        },
    });

    function onSubmit(values: z.infer<typeof complaintSchema>) {
        if (!user) return;
        // Simulate submitting complaint
        complaints.push({
            id: `comp-${Date.now()}`,
            userId: user.id,
            username: user.username,
            complaint: values.complaint,
            createdAt: new Date(),
        });

        toast({
            title: "Complaint Submitted",
            description: "Thank you for your feedback. Our team will review it shortly.",
        });
        form.reset();
    }

    return (
        <ProtectedRoute>
            <div className="container mx-auto p-4 md:p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold font-headline flex items-center gap-2"><FileWarning /> File a Complaint</h1>
                    <p className="text-muted-foreground">We value your feedback. Please describe the issue you're facing.</p>
                </header>

                <Card className="w-full max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle>Complaint Form</CardTitle>
                        <CardDescription>Your submission will be anonymous to other users but visible to administrators.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <FormField
                                    control={form.control}
                                    name="complaint"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Describe your issue</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Please provide as much detail as possible..."
                                                    className="min-h-[150px]"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <Button type="submit" disabled={form.formState.isSubmitting}>
                                    Submit Complaint
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </ProtectedRoute>
    );
}
