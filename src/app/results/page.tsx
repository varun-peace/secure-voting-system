'use client';

import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { polls } from "@/lib/mock-data";
import { Poll } from "@/lib/definitions";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { BarChart3, Info } from "lucide-react";

function PollResultsChart({ poll }: { poll: Poll }) {
    const data = poll.options.map(opt => ({ name: opt.text, votes: opt.votes }));

    return (
        <Card>
            <CardHeader>
                <CardTitle>{poll.title}</CardTitle>
                <CardDescription>
                    {poll.isClosed ? `Final results for this poll.` : `Live results for this poll.`}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "hsl(var(--background))",
                                    borderColor: "hsl(var(--border))"
                                }}
                            />
                            <Bar dataKey="votes" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}


export default function ResultsPage() {
    const closedPolls = polls.filter(p => p.isClosed);
    const activePolls = polls.filter(p => p.isActive && !p.isClosed);

    return (
        <ProtectedRoute>
            <div className="container mx-auto p-4 md:p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold font-headline flex items-center gap-2"><BarChart3/> Poll Results</h1>
                    <p className="text-muted-foreground">View the outcomes of concluded polls.</p>
                </header>

                <div className="space-y-8">
                    {activePolls.length > 0 && (
                        <Card className="bg-primary/10 border-primary/40">
                            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                                <Info className="h-6 w-6 text-primary"/>
                                <div>
                                    <CardTitle>Live Polls In Progress</CardTitle>
                                    <CardDescription className="text-primary/80">
                                        Results for active polls will be available here once they are closed by the administrator.
                                    </CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                    )}

                    {closedPolls.length > 0 ? (
                        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                           {closedPolls.map(poll => <PollResultsChart key={poll.id} poll={poll} />)}
                        </div>
                    ) : (
                        <Card className="w-full max-w-md mx-auto text-center mt-12">
                            <CardHeader>
                                <CardTitle>No Concluded Polls</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">There are no poll results to display at the moment.</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </ProtectedRoute>
    );
}
