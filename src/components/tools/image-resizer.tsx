"use client";

import { useState, ChangeEvent } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Switch } from '@/components/ui/switch';

const ImageResizer = () => {
    const [file, setFile] = useState<File | null>(null);
    const [originalUrl, setOriginalUrl] = useState<string | null>(null);
    const [resizedUrl, setResizedUrl] = useState<string | null>(null);
    const [width, setWidth] = useState(800);
    const [height, setHeight] = useState(600);
    const [isResizing, setIsResizing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [originalDimensions, setOriginalDimensions] = useState({ w: 0, h: 0 });
    const [keepAspectRatio, setKeepAspectRatio] = useState(true);
    const { toast } = useToast();

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setResizedUrl(null);
            const reader = new FileReader();
            reader.readAsDataURL(selectedFile);
            reader.onload = (event) => {
                const img = document.createElement('img');
                img.src = event.target?.result as string;
                setOriginalUrl(img.src);
                img.onload = () => {
                    setOriginalDimensions({ w: img.width, h: img.height });
                    setWidth(img.width);
                    setHeight(img.height);
                };
            };
        }
    };

    const handleWidthChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newWidth = parseInt(e.target.value, 10);
        setWidth(newWidth);
        if (keepAspectRatio && originalDimensions.w > 0) {
            const newHeight = Math.round((newWidth / originalDimensions.w) * originalDimensions.h);
            setHeight(newHeight);
        }
    };

    const handleHeightChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newHeight = parseInt(e.target.value, 10);
        setHeight(newHeight);
        if (keepAspectRatio && originalDimensions.h > 0) {
            const newWidth = Math.round((newHeight / originalDimensions.h) * originalDimensions.w);
            setWidth(newWidth);
        }
    };

    const handleResize = () => {
        if (!file || !originalUrl) {
            toast({ title: "No file selected", variant: "destructive" });
            return;
        }

        setIsResizing(true);
        setProgress(0);

        const img = document.createElement('img');
        img.src = originalUrl;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);

            let currentProgress = 0;
            const interval = setInterval(() => {
                currentProgress += 10;
                setProgress(currentProgress);
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    canvas.toBlob((blob) => {
                        if (blob) {
                            setResizedUrl(URL.createObjectURL(blob));
                        }
                        setIsResizing(false);
                    }, file.type);
                }
            }, 50);
        };
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Image Resizer</CardTitle>
                <CardDescription>Upload an image and specify new dimensions to resize it.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="image-resize">Image</Label>
                    <Input id="image-resize" type="file" accept="image/*" onChange={handleFileChange} />
                </div>
                
                {originalUrl && (
                    <>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="width">Width (px)</Label>
                                <Input id="width" type="number" value={width} onChange={handleWidthChange} />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="height">Height (px)</Label>
                                <Input id="height" type="number" value={height} onChange={handleHeightChange} />
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch id="aspect-ratio" checked={keepAspectRatio} onCheckedChange={setKeepAspectRatio} />
                            <Label htmlFor="aspect-ratio">Keep aspect ratio</Label>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <h3 className="font-semibold">Original</h3>
                                <Image src={originalUrl} alt="Original" width={400} height={300} className="rounded-md object-contain border" />
                                <p className="text-sm text-muted-foreground">{originalDimensions.w} x {originalDimensions.h} px</p>
                            </div>
                             <div className="space-y-2">
                                <h3 className="font-semibold">Resized</h3>
                                {isResizing ? <Progress value={progress} /> : resizedUrl ? (
                                    <>
                                        <Image src={resizedUrl} alt="Resized" width={400} height={300} className="rounded-md object-contain border" />
                                        <p className="text-sm text-muted-foreground">{width} x {height} px</p>
                                    </>
                                ) : (
                                    <div className="flex items-center justify-center h-[300px] border rounded-md bg-muted/50">
                                        <p className="text-muted-foreground">Resized image will appear here</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </CardContent>
            <CardFooter className="flex gap-2">
                <Button onClick={handleResize} disabled={!file || isResizing}>
                    {isResizing ? 'Resizing...' : 'Resize Image'}
                </Button>
                {resizedUrl && (
                    <Button asChild variant="outline">
                        <a href={resizedUrl} download={`resized-${file?.name}`}>Download</a>
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
};

export default ImageResizer;
