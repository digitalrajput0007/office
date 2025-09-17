"use client";

import { useState, ChangeEvent } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

type Format = 'image/png' | 'image/jpeg' | 'image/webp';

const ImageFormatConverter = () => {
    const [file, setFile] = useState<File | null>(null);
    const [originalUrl, setOriginalUrl] = useState<string | null>(null);
    const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
    const [toFormat, setToFormat] = useState<Format>('image/png');
    const [isConverting, setIsConverting] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setOriginalUrl(URL.createObjectURL(selectedFile));
            setConvertedUrl(null);
        }
    };

    const handleConvert = () => {
        if (!file) {
            toast({
                title: "No file selected",
                description: "Please upload an image to convert.",
                variant: "destructive",
            });
            return;
        }

        setIsConverting(true);
        setProgress(0);

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = document.createElement('img');
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0);

                let currentProgress = 0;
                const interval = setInterval(() => {
                    currentProgress += 10;
                    setProgress(currentProgress);
                    if (currentProgress >= 100) {
                        clearInterval(interval);
                        canvas.toBlob((blob) => {
                            if (blob) {
                                setConvertedUrl(URL.createObjectURL(blob));
                            }
                            setIsConverting(false);
                        }, toFormat, 0.9);
                    }
                }, 50);
            };
        };
    };

    const getFileExtension = (format: Format) => {
        return format.split('/')[1];
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Image Format Converter</CardTitle>
                <CardDescription>Convert your images between PNG, JPG, and WebP formats.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="image">Image</Label>
                    <Input id="image" type="file" accept="image/*" onChange={handleFileChange} />
                </div>
                
                {originalUrl && (
                    <>
                        <div className="space-y-1.5">
                            <Label htmlFor="format">Convert to</Label>
                            <Select value={toFormat} onValueChange={(value: Format) => setToFormat(value)}>
                                <SelectTrigger id="format" className="w-[180px]">
                                    <SelectValue placeholder="Select format" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="image/png">PNG</SelectItem>
                                    <SelectItem value="image/jpeg">JPG</SelectItem>
                                    <SelectItem value="image/webp">WebP</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        
                        <div className="flex justify-center">
                            {originalUrl && <Image src={originalUrl} alt="Original preview" width={300} height={200} className="rounded-md border object-contain" />}
                        </div>

                        {isConverting && (
                            <div className="space-y-2">
                                <Label>Converting...</Label>
                                <Progress value={progress} />
                            </div>
                        )}
                        
                        {convertedUrl && !isConverting && (
                            <div className="text-center space-y-2">
                                <h3 className="font-semibold">Conversion Complete!</h3>
                                <p className="text-sm text-muted-foreground">Your image is ready for download.</p>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
            <CardFooter className="flex gap-2">
                <Button onClick={handleConvert} disabled={!file || isConverting}>
                    {isConverting ? 'Converting...' : 'Convert'}
                </Button>
                {convertedUrl && (
                    <Button asChild variant="outline">
                        <a href={convertedUrl} download={`converted-image.${getFileExtension(toFormat)}`}>Download Converted Image</a>
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
};

export default ImageFormatConverter;
