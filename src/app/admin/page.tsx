'use client';

import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Poll } from "@/lib/definitions";
import { polls, complaints } from "@/lib/mock-data";
import { LayoutDashboard, List, MessageSquare, PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { format } from 'date-fns';

function PollManager() {
    const { toast } = useToast();
    const [_, setForceRender] = useState(0); // to force re-render on state change
    const [newPollTitle, setNewPollTitle] = useState('');
    const [newPollOptions, setNewPollOptions] = useState(['', '']);

    const handleTogglePoll = (pollId: string, type: 'start' | 'stop') => {
        const poll = polls.find(p => p.id === pollId);
        if (poll) {
            if(type === 'start') {
                poll.isActive = true;
                poll.isClosed = false;
            } else {
                poll.isActive = false;
                poll.isClosed = true;
            }
            setForceRender(c => c + 1);
            toast({ title: `Poll ${type === 'start' ? 'Started' : 'Stopped'}`, description: `The poll "${poll.title}" is now ${type === 'start' ? 'active' : 'closed'}.` });
        }
    };
    
    const handleAddOption = () => {
        setNewPollOptions([...newPollOptions, '']);
    };
    
    const handleOptionChange = (index: number, value: string) => {
        const updatedOptions = [...newPollOptions];
        updatedOptions[index] = value;
        setNewPollOptions(updatedOptions);
    };

    const handleRemoveOption = (index: number) => {
        if (newPollOptions.length > 2) {
            const updatedOptions = newPollOptions.filter((_, i) => i !== index);
            setNewPollOptions(updatedOptions);
        } else {
            toast({ variant: 'destructive', title: 'Cannot remove option', description: 'A poll must have at least two options.' });
        }
    };

    const handleCreatePoll = () => {
        if (newPollTitle.trim() === '' || newPollOptions.some(opt => opt.trim() === '')) {
            toast({ variant: 'destructive', title: 'Invalid Poll Data', description: 'Please fill out the title and all options.' });
            return;
        }

        const newPoll: Poll = {
            id: `poll-${Date.now()}`,
            title: newPollTitle,
            options: newPollOptions.map((opt, i) => ({ id: `opt-${Date.now()}-${i}`, text: opt, votes: 0 })),
            isActive: false,
            isClosed: false,
        };

        polls.unshift(newPoll);
        toast({ title: 'Poll Created!', description: 'The new poll has been added and is ready to be started.' });
        setNewPollTitle('');
        setNewPollOptions(['', '']);
    };

    return (
        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Create New Poll</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="poll-title">Poll Title</Label>
                        <Input id="poll-title" placeholder="e.g., Best Programming Language" value={newPollTitle} onChange={e => setNewPollTitle(e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label>Options</Label>
                        {newPollOptions.map((option, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <Input placeholder={`Option ${index + 1}`} value={option} onChange={e => handleOptionChange(index, e.target.value)} />
                                <Button variant="ghost" size="icon" onClick={() => handleRemoveOption(index)} disabled={newPollOptions.length <= 2}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleAddOption}><PlusCircle className="mr-2 h-4 w-4"/>Add Option</Button>
                        <Button onClick={handleCreatePoll}>Create Poll</Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Manage Existing Polls</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {polls.map(poll => (
                                <TableRow key={poll.id}>
                                    <TableCell className="font-medium">{poll.title}</TableCell>
                                    <TableCell>
                                        {poll.isClosed ? 'Closed' : poll.isActive ? 'Active' : 'Inactive'}
                                    </TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button size="sm" onClick={() => handleTogglePoll(poll.id, 'start')} disabled={poll.isActive}>Start</Button>
                                        <Button size="sm" variant="destructive" onClick={() => handleTogglePoll(poll.id, 'stop')} disabled={!poll.isActive}>Stop</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}

function ComplaintsViewer() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>User Complaints</CardTitle>
                <CardDescription>Review and address feedback from users.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Complaint</TableHead>
                            <TableHead>Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {complaints.map(c => (
                            <TableRow key={c.id}>
                                <TableCell className="font-medium">{c.username}</TableCell>
                                <TableCell>{c.complaint}</TableCell>
                                <TableCell>{format(c.createdAt, 'PPp')}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}


export default function AdminPage() {
    return (
        <ProtectedRoute adminOnly={true}>
            <div className="container mx-auto p-4 md:p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold font-headline flex items-center gap-2"><LayoutDashboard/> Admin Panel</h1>
                    <p className="text-muted-foreground">Manage polls and review user complaints.</p>
                </header>

                <Tabs defaultValue="polls">
                    <TabsList className="grid w-full grid-cols-2 max-w-md">
                        <TabsTrigger value="polls"><List className="mr-2 h-4 w-4"/>Poll Management</TabsTrigger>
                        <TabsTrigger value="complaints"><MessageSquare className="mr-2 h-4 w-4"/>Complaints</TabsTrigger>
                    </TabsList>
                    <TabsContent value="polls" className="mt-6">
                        <PollManager />
                    </TabsContent>
                    <TabsContent value="complaints" className="mt-6">
                        <ComplaintsViewer />
                    </TabsContent>
                </Tabs>
            </div>
        </ProtectedRoute>
    );
}
