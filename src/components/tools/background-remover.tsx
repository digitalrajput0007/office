"use client";

import { useState, useRef, ChangeEvent, MouseEvent, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Wand2, UploadCloud, X } from 'lucide-react';
import Image from 'next/image';
import { Progress } from '../ui/progress';

const BackgroundRemover = () => {
    const [file, setFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [processedUrl, setProcessedUrl] = useState<string | null>(null);
    const [tolerance, setTolerance] = useState(20);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();

    const processFile = (selectedFile: File) => {
        setFile(selectedFile);
        const url = URL.createObjectURL(selectedFile);
        setImageUrl(url);
        setProcessedUrl(null);
        
        const img = new Image();
        img.src = url;
        img.onload = () => {
            const canvas = canvasRef.current;
            if (canvas) {
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0);
                setProcessedUrl(canvas.toDataURL());
            }
        };
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            processFile(selectedFile);
        }
    };

    const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    }, []);


    const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const pixel = ctx.getImageData(x, y, 1, 1).data;
        const [r, g, b] = pixel;

        removeColor(r, g, b);
        toast({ title: "Magic wand applied!", description: `Removed color (${r}, ${g}, ${b}) and similar shades.` });
    };

    const removeColor = (targetR: number, targetG: number, targetB: number) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d', { willReadFrequently: true });
        if (!ctx || !canvas) return;

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            const distance = Math.sqrt(
                Math.pow(r - targetR, 2) + Math.pow(g - targetG, 2) + Math.pow(b - targetB, 2)
            );

            if (distance < tolerance) {
                data[i + 3] = 0; // Set alpha to 0
            }
        }
        ctx.putImageData(imageData, 0, 0);
        setProcessedUrl(canvas.toDataURL());
    };
    
    const handleDownload = () => {
        if (!processedUrl) return;

        setIsProcessing(true);
        setProgress(0);
        
        let currentProgress = 0;
        const interval = setInterval(() => {
            currentProgress += 5;
            setProgress(currentProgress);
            if (currentProgress >= 100) {
                clearInterval(interval);
                const link = document.createElement('a');
                link.href = processedUrl;
                link.download = 'image-no-bg.png';
                link.click();
                setIsProcessing(false);
            }
        }, 150);
    }
    
    const handleReset = () => {
        setFile(null);
        setImageUrl(null);
        setProcessedUrl(null);
        setProgress(0);
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }


    return (
        <Card>
            <CardHeader>
                <CardTitle>Background Remover</CardTitle>
                <CardDescription>A simple, client-side tool. Upload an image, then click a color to make it transparent.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {!imageUrl ? (
                     <div 
                        className="relative flex flex-col items-center justify-center w-full h-[450px] border-2 border-dashed border-muted rounded-lg cursor-pointer"
                        onDragOver={onDragOver}
                        onDrop={onDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                      <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground mb-2">Drag & drop your image here</p>
                      <Button variant="outline" type="button">Browse File</Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </div>
                ) : (
                    <>
                        <div className="space-y-2">
                            <Label>Tolerance: {tolerance}</Label>
                            <Slider value={[tolerance]} max={100} step={1} onValueChange={(val) => setTolerance(val[0])} />
                        </div>
                        <div className="flex flex-col items-center gap-4">
                             <div className="flex items-center gap-2 text-primary p-2 bg-primary/10 rounded-md">
                                <Wand2 className="h-5 w-5"/>
                                <p className="font-medium">Click on the image to remove a color</p>
                            </div>
                            <div className="relative aspect-video w-full rounded-lg border overflow-hidden group bg-muted/20">
                                <canvas
                                    ref={canvasRef}
                                    onClick={handleCanvasClick}
                                    className="cursor-crosshair w-full h-full"
                                />
                                <Button
                                    variant="destructive"
                                    size="icon"
                                    className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={handleReset}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                         {isProcessing && (
                            <div className="space-y-2">
                                <Label>Preparing Download...</Label>
                                <Progress value={progress} />
                            </div>
                        )}
                    </>
                )}
            </CardContent>
            {imageUrl && (
                <CardFooter>
                     <Button onClick={handleDownload} disabled={!processedUrl || isProcessing}>
                        {isProcessing ? 'Preparing...' : 'Download Image'}
                     </Button>
                </CardFooter>
            )}
        </Card>
    );
};

export default BackgroundRemover;
