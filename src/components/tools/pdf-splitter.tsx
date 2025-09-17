"use client";

import { useState, ChangeEvent, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { FileText } from 'lucide-react';

const PdfSplitter = () => {
    const [file, setFile] = useState<File | null>(null);
    const [isSplitting, setIsSplitting] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
        }
    };

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isSplitting) {
            setProgress(0);
            const totalDuration = 3000;
            const interval = 50;
            const increment = (interval / totalDuration) * 100;

            timer = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(timer);
                        setIsSplitting(false);
                        toast({
                            title: "Coming Soon!",
                            description: "This feature is currently under development.",
                        });
                        return 100;
                    }
                    return prev + increment;
                });
            }, interval);
        }
        return () => clearInterval(timer);
    }, [isSplitting, toast]);

    const handleSplit = () => {
        if (!file) {
            toast({
                title: "No file selected",
                description: "Please select a PDF file to split.",
                variant: "destructive",
            });
            return;
        }
        setIsSplitting(true);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>PDF Splitter</CardTitle>
                <CardDescription>Upload a PDF file to split it into individual pages.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full items-center gap-1.5">
                    <Label htmlFor="pdf">PDF File</Label>
                    <Input id="pdf" type="file" accept=".pdf" onChange={handleFileChange} />
                </div>

                {file && (
                    <div>
                        <h3 className="font-semibold mb-2">Selected File:</h3>
                        <div className="flex items-center justify-between p-2 border rounded-md">
                            <div className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-destructive" />
                                <span className="text-sm font-medium truncate">{file.name}</span>
                            </div>
                        </div>
                    </div>
                )}
                
                {isSplitting && (
                     <div className="space-y-2">
                        <Label>Splitting...</Label>
                        <Progress value={progress} />
                        <p className="text-sm text-muted-foreground text-center">{Math.round(progress)}%</p>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handleSplit} disabled={isSplitting || !file}>
                    {isSplitting ? 'Splitting...' : 'Split PDF'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default PdfSplitter;
