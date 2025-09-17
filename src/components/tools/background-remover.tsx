"use client";

import { useState, useRef, ChangeEvent, MouseEvent, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Wand2, UploadCloud, X, CheckCircle, FileIcon } from 'lucide-react';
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
    const [isPreparing, setIsPreparing] = useState(false);
    const [showDownload, setShowDownload] = useState(false);
    const { toast } = useToast();


    const processFile = (selectedFile: File) => {
        setFile(selectedFile);
        const url = URL.createObjectURL(selectedFile);
        setImageUrl(url);
        setProcessedUrl(null);
        setShowDownload(false);
        setIsPreparing(false);
        
        const img = new window.Image();
        img.src = url;
        img.onload = () => {
            const canvas = canvasRef.current;
            if (canvas) {
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0);
            }
        };
        img.onerror = () => {
            toast({ title: "Error loading image", description: "The selected file could not be loaded as an image.", variant: "destructive" });
            handleReset();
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
        if (!canvasRef.current || !imageUrl) return;
        
        const img = new window.Image();
        img.src = imageUrl;
        img.onload = () => {
            const canvas = canvasRef.current;
            if(!canvas) return;
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) return;
            ctx.drawImage(img, 0, 0);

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
    };

    const removeColor = (targetR: number, targetG: number, targetB: number) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d', { willReadFrequently: true });
        if (!ctx || !canvas) return;

        setIsProcessing(true);
        setProgress(0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        let currentProgress = 0;
        const interval = setInterval(() => {
            currentProgress += 100/60; // 3 seconds at 60fps
            setProgress(currentProgress);
            if (currentProgress >= 100) {
                clearInterval(interval);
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
                setIsProcessing(false);
            }
        }, 50);

    };
    
    const handlePrepareDownload = () => {
        if (!processedUrl) return;

        setIsPreparing(true);
        setProgress(0);
        
        let currentProgress = 0;
        const interval = setInterval(() => {
            currentProgress += 100/60; // 3 seconds at 60fps
            setProgress(currentProgress);
            if (currentProgress >= 100) {
                clearInterval(interval);
                setIsPreparing(false);
                setShowDownload(true);
            }
        }, 50);
    }

    const handleDownload = () => {
         if (!processedUrl) return;
         const link = document.createElement('a');
         link.href = processedUrl;
         link.download = 'image-no-bg.png';
         link.click();
    }
    
    const handleReset = () => {
        setFile(null);
        setImageUrl(null);
        setProcessedUrl(null);
        setProgress(0);
        setIsProcessing(false);
        setIsPreparing(false);
        setShowDownload(false);
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }


    return (
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">Background Remover</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">A simple, client-side tool. Upload an image, then click a color to make it transparent.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {!imageUrl ? (
                         <div 
                            className="relative flex flex-col items-center justify-center w-full min-h-[450px] border-2 border-dashed border-muted rounded-lg cursor-pointer bg-card hover:border-primary/20 transition-colors"
                            onDragOver={onDragOver}
                            onDrop={onDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                          <div className="text-center">
                            <UploadCloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground mb-2 font-semibold">Click to upload or drag and drop</p>
                            <p className="text-sm text-muted-foreground">PNG, JPG, WEBP accepted</p>
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileChange}
                          />
                        </div>
                    ) : (
                        <div className="relative aspect-video w-full rounded-lg border overflow-hidden group bg-muted/20">
                            <canvas
                                ref={canvasRef}
                                onClick={handleCanvasClick}
                                className="cursor-crosshair w-full h-full"
                                style={{ display: showDownload ? 'none' : 'block' }}
                            />
                            {imageUrl && !showDownload && <Image src={imageUrl} alt="Original Preview" layout="fill" objectFit="contain" className="p-4 -z-10" />}
                            {showDownload && processedUrl && <Image src={processedUrl} alt="Processed Preview" layout="fill" objectFit="contain" className="p-4" />}

                            { showDownload ? (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center flex-col gap-4">
                                    <CheckCircle className="h-16 w-16 text-white" />
                                    <h3 className="text-2xl font-bold text-white">Done!</h3>
                                </div>
                            ) : null }

                            <Button
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={handleReset}
                                disabled={isProcessing || isPreparing}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                    
                    {imageUrl && (
                        <div className="rounded-lg bg-card border p-8 flex flex-col justify-center">
                            {isProcessing ? (
                                <div className="space-y-4 text-center">
                                    <p>Applying magic wand...</p>
                                    <Progress value={progress} />
                                </div>
                            ) : isPreparing ? (
                                <div className="space-y-4 text-center">
                                    <p>Preparing download...</p>
                                    <Progress value={progress} />
                                </div>
                            ) : showDownload ? (
                                <div className="text-center">
                                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                                    <h3 className="text-xl font-bold mb-2">Ready to Download</h3>
                                    <p className="text-muted-foreground mb-4">Your background-free image is prepared.</p>
                                    <div className="flex gap-2 justify-center">
                                        <Button onClick={handleDownload}>Download Image</Button>
                                        <Button variant="ghost" onClick={handleReset}>Start over</Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                     <div className="flex items-center gap-2 text-primary p-2 bg-primary/10 rounded-md">
                                        <Wand2 className="h-5 w-5"/>
                                        <p className="font-medium">Click on the image to remove a color</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Tolerance: {tolerance}</Label>
                                        <Slider value={[tolerance]} max={100} step={1} onValueChange={(val) => setTolerance(val[0])} disabled={isProcessing || isPreparing} />
                                    </div>
                                    <Button onClick={handlePrepareDownload} disabled={!processedUrl || isProcessing || isPreparing} className="w-full">
                                        Prepare Download
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default BackgroundRemover;
