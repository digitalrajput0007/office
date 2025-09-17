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

        setTimeout(() => {
            const randomIndex = Math.floor(Math.random() * items.length);
            setPickedItem(items[randomIndex]);
            setIsPicking(false);
        }, 500); // A small delay for effect
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Random Picker</CardTitle>
                <CardDescription>Enter a list of items (names, numbers, etc.), one per line, and pick a random one.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="item-list">List of Items</Label>
                    <Textarea
                        id="item-list"
                        placeholder="Alice\nBob\nCharlie"
                        value={listInput}
                        onChange={(e) => setListInput(e.target.value)}
                        className="h-48"
                    />
                </div>
                
                {pickedItem && !isPicking && (
                    <Alert className="bg-primary/10 border-primary/20">
                        <Star className="h-5 w-5 text-primary" />
                        <AlertTitle className="text-primary font-bold text-lg">And the winner is...</AlertTitle>
                        <AlertDescription className="font-semibold text-xl text-foreground">
                            {pickedItem}
                        </AlertDescription>
                    </Alert>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handlePick} disabled={isPicking}>
                    {isPicking ? 'Picking...' : 'Pick a Random Item'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default RandomPicker;
