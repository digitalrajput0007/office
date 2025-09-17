"use client";

import { useState, ChangeEvent, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Switch } from '@/components/ui/switch';
import { UploadCloud, X } from 'lucide-react';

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
    const fileInputRef = useRef<HTMLInputElement>(null);
    const aspectRatio = useRef(1);
    const [isPreparing, setIsPreparing] = useState(false);
    const [prepareProgress, setPrepareProgress] = useState(0);
    const [showDownload, setShowDownload] = useState(false);

    const processFile = (selectedFile: File) => {
        setFile(selectedFile);
        setResizedUrl(null);
        setProgress(0);
        setShowDownload(false);
        const reader = new FileReader();
        reader.readAsDataURL(selectedFile);
        reader.onload = (event) => {
            const img = document.createElement('img');
            const imgSrc = event.target?.result as string;
            img.src = imgSrc;
            setOriginalUrl(imgSrc);
            img.onload = () => {
                setOriginalDimensions({ w: img.width, h: img.height });
                setWidth(img.width);
                setHeight(img.height);
                if (img.height > 0) {
                    aspectRatio.current = img.width / img.height;
                }
            };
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

    const handleWidthChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newWidth = parseInt(e.target.value, 10) || 0;
        setWidth(newWidth);
        if (keepAspectRatio) {
            const newHeight = Math.round(newWidth / aspectRatio.current);
            setHeight(newHeight);
        }
    };

    const handleHeightChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newHeight = parseInt(e.target.value, 10) || 0;
        setHeight(newHeight);
        if (keepAspectRatio) {
            const newWidth = Math.round(newHeight * aspectRatio.current);
            setWidth(newWidth);
        }
    };

    const handleResize = () => {
        if (!file || !originalUrl) {
            toast({ title: "No file selected", variant: "destructive" });
            return;
        }

        setIsResizing(true);
        setResizedUrl(null);
        setProgress(0);
        setPrepareProgress(0);
        setIsPreparing(false);
        setShowDownload(false);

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
                currentProgress += 5;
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
            }, 150);
        };
    };

    const handlePrepareDownload = () => {
        if (!resizedUrl) return;
        setIsPreparing(true);
        setPrepareProgress(0);

        let currentProgress = 0;
        const interval = setInterval(() => {
            currentProgress += 5;
            setPrepareProgress(currentProgress);
            if (currentProgress >= 100) {
                clearInterval(interval);
                setIsPreparing(false);
                setShowDownload(true);
            }
        }, 150);
    }
    
    const handleDownload = () => {
        if (!resizedUrl) return;
        const link = document.createElement('a');
        link.href = resizedUrl;
        link.download = `resized-${file?.name}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }


    const handleReset = () => {
        setFile(null);
        setOriginalUrl(null);
        setResizedUrl(null);
        setProgress(0);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        setIsPreparing(false);
        setPrepareProgress(0);
        setShowDownload(false);
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Image Resizer</CardTitle>
                <CardDescription>Upload an image and specify new dimensions to resize it.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 {!originalUrl ? (
                    <div 
                        className="relative flex flex-col items-center justify-center w-full h-[450px] border-2 border-dashed border-muted rounded-lg cursor-pointer"
                        onDragOver={onDragOver}
                        onDrop={onDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                      <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground mb-2">Drag & drop your image here, or click to browse</p>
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
                        <div className="relative aspect-video rounded-lg border overflow-hidden group bg-muted/20">
                           <Image
                                src={originalUrl}
                                alt="Preview"
                                layout="fill"
                                objectFit="contain"
                                className="p-4"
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
                        
                        {(isResizing || (progress > 0 && progress < 100)) && (
                            <div className="space-y-2">
                                <Label>Resizing...</Label>
                                <Progress value={progress} />
                            </div>
                        )}

                        {resizedUrl && !isResizing && progress === 100 && (
                            <div className="space-y-2">
                                <h3 className="font-semibold">Resized Preview</h3>
                                 <div className="relative aspect-video rounded-lg border overflow-hidden bg-muted/20">
                                   <Image src={resizedUrl} alt="Resized" layout="fill" objectFit="contain" className="p-4" />
                                </div>
                                <p className="text-sm text-muted-foreground">{width} x {height} px</p>
                            </div>
                        )}
                         {isPreparing && (
                            <div className="space-y-2">
                                <Label>Preparing Download...</Label>
                                <Progress value={prepareProgress} />
                            </div>
                        )}
                    </>
                )}
            </CardContent>
            {originalUrl && (
                <CardFooter className="flex gap-2">
                    <Button onClick={handleResize} disabled={!file || isResizing || isPreparing}>
                        {isResizing ? 'Resizing...' : 'Resize Image'}
                    </Button>
                    {resizedUrl && !isResizing && progress === 100 && !showDownload && (
                        <Button onClick={handlePrepareDownload} variant="outline" disabled={isPreparing}>
                            {isPreparing ? 'Preparing...' : 'Prepare Download'}
                        </Button>
                    )}
                    {showDownload && <Button onClick={handleDownload}>Download</Button>}
                </CardFooter>
            )}
        </Card>
    );
};

export default ImageResizer;
