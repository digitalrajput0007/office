"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Check, Star } from 'lucide-react';

const RandomPicker = () => {
    const [listInput, setListInput] = useState('');
    const [pickedItem, setPickedItem] = useState('');
    const [isPicking, setIsPicking] = useState(false);
    const { toast } = useToast();

    const handlePick = () => {
        const items = listInput.split('\n').map(item => item.trim()).filter(Boolean);
        if (items.length === 0) {
            toast({
                title: "List is empty",
                description: "Please enter some items to pick from.",
                variant: "destructive",
            });
            return;
        }

        setIsPicking(true);
        setPickedItem('');

        const pickInterval = setInterval(() => {
             const randomIndex = Math.floor(Math.random() * items.length);
             setPickedItem(items[randomIndex]);
        }, 100);


        setTimeout(() => {
            clearInterval(pickInterval);
            setIsPicking(false);
        }, 2000);
    };

    return (
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">Random Picker</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">Enter a list of items, one per line, and pick a random one.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8 space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="item-list">List of Items</Label>
                            <Textarea
                                id="item-list"
                                placeholder="Alice\nBob\nCharlie"
                                value={listInput}
                                onChange={(e) => setListInput(e.target.value)}
                                className="h-80 bg-card border rounded-lg"
                            />
                        </div>
                        <Button onClick={handlePick} disabled={isPicking} className="w-full">
                            {isPicking ? 'Picking...' : 'Pick a Random Item'}
                        </Button>
                    </div>
                     <div className="p-8 rounded-lg bg-card border flex flex-col justify-center items-center text-center min-h-[380px]">
                        {pickedItem ? (
                            <div className='flex flex-col items-center gap-4'>
                                 <div className={`transition-transform duration-100 ${isPicking ? 'scale-110' : 'scale-100'}`}>
                                    <p className="text-lg text-muted-foreground">{isPicking ? "And the winner is..." : "The winner is"}</p>
                                    <p className="text-4xl font-bold text-primary animate-in fade-in zoom-in-95">{pickedItem}</p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-muted-foreground">The winner will be shown here</p>
                        )}
                    </div>
                 </div>
            </CardContent>
        </Card>
    );
};

export default RandomPicker;
