"use client";

import { useState, ChangeEvent, useRef, useCallback } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { UploadCloud, X } from 'lucide-react';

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
    const [isPreparing, setIsPreparing] = useState(false);
    const [prepareProgress, setPrepareProgress] = useState(0);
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
        setIsPreparing(false);
        setPrepareProgress(0);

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
                    currentProgress += 5;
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
                }, 150);
            };
        };
    };

    const handlePrepareDownload = () => {
        if (!convertedUrl) return;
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
        setIsPreparing(false);
        setPrepareProgress(0);
        setShowDownload(false);
    }

    const getFileExtension = (format: Format) => {
        return format.split('/')[1];
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Image Format Converter</CardTitle>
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

                        {(isConverting || (progress > 0 && progress < 100)) && (
                            <div className="space-y-2">
                                <Label>Converting...</Label>
                                <Progress value={progress} />
                            </div>
                        )}
                        
                        {convertedUrl && !isConverting && progress === 100 && (
                            <div className="text-center space-y-4">
                                <h3 className="font-semibold">Conversion Complete!</h3>
                                <p className="text-sm text-muted-foreground">Your image is ready for download.</p>
                                <div className="relative aspect-video rounded-lg border overflow-hidden bg-muted/20">
                                   <Image
                                        src={convertedUrl}
                                        alt="Converted Preview"
                                        layout="fill"
                                        objectFit="contain"
                                        className="p-4"
                                    />
                                </div>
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
                     <Button onClick={handleConvert} disabled={!file || isConverting || isPreparing}>
                        {isConverting ? 'Converting...' : 'Convert'}
                    </Button>
                    {convertedUrl && !isConverting && progress === 100 && !showDownload && (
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

export default ImageFormatConverter;
