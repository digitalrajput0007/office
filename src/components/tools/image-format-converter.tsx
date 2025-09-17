"use client";

import { useState, ChangeEvent, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { UploadCloud, X, CheckCircle } from 'lucide-react';

type Format = 'image/png' | 'image/jpeg' | 'image/webp';

const ImageFormatConverter = () => {
    const [file, setFile] = useState<File | null>(null);
    const [originalUrl, setOriginalUrl] = useState<string | null>(null);
    const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
    const [toFormat, setToFormat] = useState<Format>('image/png');
    const [isConverting, setIsConverting] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showDownload, setShowDownload] = useState(false);


    const processFile = (selectedFile: File) => {
        setFile(selectedFile);
        setOriginalUrl(URL.createObjectURL(selectedFile));
        setConvertedUrl(null);
        setProgress(0);
        setShowDownload(false);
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
        setConvertedUrl(null);
        setProgress(0);
        setShowDownload(false);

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
                if (file.type !== 'image/png' && toFormat === 'image/jpeg') {
                    ctx!.fillStyle = 'white';
                    ctx!.fillRect(0, 0, canvas.width, canvas.height);
                }
                ctx?.drawImage(img, 0, 0);

                let currentProgress = 0;
                const interval = setInterval(() => {
                    currentProgress += 100/60; // 3 seconds at 60fps
                    setProgress(currentProgress);
                    if (currentProgress >= 100) {
                        clearInterval(interval);
                        canvas.toBlob((blob) => {
                            if (blob) {
                                setConvertedUrl(URL.createObjectURL(blob));
                            }
                            setIsConverting(false);
                            setShowDownload(true);
                        }, toFormat, 0.9);
                    }
                }, 50);
            };
        };
    };
    
    const handleDownload = () => {
        if (!convertedUrl) return;
        const link = document.createElement('a');
        link.href = convertedUrl;
        link.download = `converted-image.${getFileExtension(toFormat)}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }


    const handleReset = () => {
        setFile(null);
        setOriginalUrl(null);
        setConvertedUrl(null);
        setProgress(0);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        setShowDownload(false);
        setIsConverting(false);
    }

    const getFileExtension = (format: Format) => {
        return format.split('/')[1];
    }

    return (
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">Image Format Converter</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">Convert images between formats (e.g., PNG, JPG, WebP).</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="relative aspect-video w-full rounded-lg border overflow-hidden group bg-muted/20">
                        {!originalUrl ? (
                            <div 
                                className="relative flex flex-col items-center justify-center w-full h-full cursor-pointer"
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
                            <>
                                <Image
                                    src={showDownload && convertedUrl ? convertedUrl : originalUrl}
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
                                    disabled={isConverting}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </>
                        )}
                    </div>
                    <div className="rounded-lg bg-card border p-8 flex flex-col justify-center">
                        {!file ? (
                             <div className='text-center text-muted-foreground'>
                                <p>Upload an image to get started</p>
                            </div>
                        ) : isConverting ? (
                            <div className="space-y-4 text-center">
                                <p>Converting image...</p>
                                <Progress value={progress} />
                            </div>
                        ) : showDownload ? (
                            <div className="text-center">
                                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                                <h3 className="text-xl font-bold mb-2">Conversion Complete</h3>
                                <p className="text-muted-foreground mb-4">Your image is ready for download as a {getFileExtension(toFormat).toUpperCase()} file.</p>
                                <div className="flex gap-2 justify-center">
                                    <Button onClick={handleDownload}>Download</Button>
                                    <Button variant="ghost" onClick={handleReset}>Convert another</Button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="font-semibold mb-2">File Information</h3>
                                    <div className="text-sm text-muted-foreground space-y-1">
                                        <p>Name: {file.name}</p>
                                        <p>Size: {(file.size / 1024).toFixed(2)} KB</p>
                                        <p>Type: {file.type}</p>
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="format">Convert to</Label>
                                    <Select value={toFormat} onValueChange={(value: Format) => setToFormat(value)}>
                                        <SelectTrigger id="format" className="w-full">
                                            <SelectValue placeholder="Select format" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="image/png">PNG</SelectItem>
                                            <SelectItem value="image/jpeg">JPG</SelectItem>
                                            <SelectItem value="image/webp">WebP</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button onClick={handleConvert} disabled={!file || isConverting} className="w-full">
                                    {isConverting ? 'Converting...' : 'Convert Image'}
                                </Button>
                            </div>
                        )}
                    </div>
                 </div>
            </CardContent>
        </Card>
    );
};

export default ImageFormatConverter;
