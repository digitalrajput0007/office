"use client";

import { useState, ChangeEvent, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { X, FileIcon } from 'lucide-react';
import Image from 'next/image';


const ImageToPdf = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [isConverting, setIsConverting] = useState(false);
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
        if (isConverting) {
            setProgress(0);
            const totalDuration = 3000; // 3 seconds
            const interval = 50;
            const increment = (interval / totalDuration) * 100;

            timer = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(timer);
                        setIsConverting(false);
                        toast({
                            title: "Coming Soon!",
                            description: "This feature is currently under development. Please check back later.",
                            variant: "default",
                        });
                        return 100;
                    }
                    return prev + increment;
                });
            }, interval);
        }
        return () => clearInterval(timer);
    }, [isConverting, toast]);

    const handleConvert = () => {
        if (files.length === 0) {
            toast({
                title: "No files selected",
                description: "Please select one or more images to convert.",
                variant: "destructive",
            });
            return;
        }
        setIsConverting(true);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Image to PDF Converter</CardTitle>
                <CardDescription>Upload one or more images to convert them into a single PDF document.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full items-center gap-1.5">
                    <Label htmlFor="pictures">Images</Label>
                    <Input id="pictures" type="file" accept="image/*" multiple onChange={handleFileChange} />
                </div>

                {files.length > 0 && (
                    <div>
                        <h3 className="font-semibold mb-2">Selected Files:</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {files.map((file, index) => (
                                <div key={index} className="relative group border rounded-lg overflow-hidden">
                                    <Image
                                        src={URL.createObjectURL(file)}
                                        alt={file.name}
                                        width={150}
                                        height={150}
                                        className="object-cover w-full h-32"
                                    />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="destructive"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => handleRemoveFile(index)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <p className="text-xs p-1 truncate bg-secondary">{file.name}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {isConverting && (
                     <div className="space-y-2">
                        <Label>Converting...</Label>
                        <Progress value={progress} />
                        <p className="text-sm text-muted-foreground text-center">{Math.round(progress)}%</p>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handleConvert} disabled={isConverting || files.length === 0}>
                    {isConverting ? 'Converting...' : 'Convert to PDF'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default ImageToPdf;
