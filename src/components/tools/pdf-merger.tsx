"use client";

import { useState, ChangeEvent, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { FileText, X } from 'lucide-react';

const PdfMerger = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [isMerging, setIsMerging] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files));
        }
    };

    const handleRemoveFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isMerging) {
            setProgress(0);
            const totalDuration = 3000;
            const interval = 50;
            const increment = (interval / totalDuration) * 100;

            timer = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(timer);
                        setIsMerging(false);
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
    }, [isMerging, toast]);

    const handleMerge = () => {
        if (files.length < 2) {
            toast({
                title: "Not enough files",
                description: "Please select at least two PDF files to merge.",
                variant: "destructive",
            });
            return;
        }
        setIsMerging(true);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>PDF Merger</CardTitle>
                <CardDescription>Upload multiple PDF files to merge them into a single document.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full items-center gap-1.5">
                    <Label htmlFor="pdfs">PDF Files</Label>
                    <Input id="pdfs" type="file" accept=".pdf" multiple onChange={handleFileChange} />
                </div>

                {files.length > 0 && (
                    <div>
                        <h3 className="font-semibold mb-2">Selected Files (in order of merging):</h3>
                        <ul className="space-y-2">
                            {files.map((file, index) => (
                                <li key={index} className="flex items-center justify-between p-2 border rounded-md">
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-destructive" />
                                        <span className="text-sm font-medium truncate">{file.name}</span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => handleRemoveFile(index)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                
                {isMerging && (
                     <div className="space-y-2">
                        <Label>Merging...</Label>
                        <Progress value={progress} />
                        <p className="text-sm text-muted-foreground text-center">{Math.round(progress)}%</p>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handleMerge} disabled={isMerging || files.length < 2}>
                    {isMerging ? 'Merging...' : 'Merge PDFs'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default PdfMerger;
