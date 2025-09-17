
"use client";

import { useState, useRef, ChangeEvent, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, X, CheckCircle } from 'lucide-react';
import Image from 'next/image';
import { PDFDocument } from 'pdf-lib';
import { Progress } from '../ui/progress';

const ImageToPdf = () => {
    const [file, setFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const [progress, setProgress] = useState(0);
    const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
    const [showDownload, setShowDownload] = useState(false);

    const processFile = (selectedFile: File) => {
        if (!selectedFile.type.startsWith('image/')) {
            toast({
                title: "Invalid file type",
                description: "Please upload an image file.",
                variant: "destructive",
            });
            return;
        }
        setFile(selectedFile);
        setImageUrl(URL.createObjectURL(selectedFile));
        setShowDownload(false);
        setPdfBytes(null);
        setProgress(0);
        setIsConverting(false);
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


    const handleConvert = async () => {
        if (!file) return;

        setIsConverting(true);
        setShowDownload(false);
        setProgress(0);
        
        try {
            const imageBytes = await file.arrayBuffer();
            
            let currentProgress = 0;
            const interval = setInterval(async () => {
                currentProgress += 100/60; // 3 seconds at 60fps
                setProgress(currentProgress);
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    
                    const pdfDoc = await PDFDocument.create();
            
                    let image;
                    if (file.type === 'image/jpeg') {
                        image = await pdfDoc.embedJpg(imageBytes);
                    } else if (file.type === 'image/png') {
                        image = await pdfDoc.embedPng(imageBytes)
                    } else {
                         toast({
                            title: "Unsupported Image Type",
                            description: "Please use a JPG or PNG file.",
                            variant: "destructive",
                        });
                        setIsConverting(false);
                        return;
                    }
                    
                    const page = pdfDoc.addPage([image.width, image.height]);
                    page.drawImage(image, {
                        x: 0,
                        y: 0,
                        width: image.width,
                        height: image.height,
                    });
        
                    const finalPdfBytes = await pdfDoc.save();
                    setPdfBytes(finalPdfBytes);
                    setIsConverting(false);
                    setShowDownload(true);
                }
            }, 50);

        } catch (error) {
            console.error(error);
             toast({
                title: "Conversion Failed",
                description: "There was an error converting the image to PDF.",
                variant: "destructive",
            });
            setIsConverting(false);
        }
    };

    const handleDownload = () => {
        if (!pdfBytes || !file) return;
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${file.name.split('.')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    const handleReset = () => {
        setFile(null);
        setImageUrl(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        setIsConverting(false);
        setProgress(0);
        setShowDownload(false);
        setPdfBytes(null);
    }
    
    return (
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">Image to PDF</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">Convert your JPG, PNG, and other images to a PDF document.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8">
                {!imageUrl ? (
                    <div 
                        className="relative flex flex-col items-center justify-center w-full h-[450px] border-2 border-dashed border-muted rounded-lg cursor-pointer bg-card hover:border-primary/20 transition-colors"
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
                        accept="image/jpeg,image/png"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                    </div>
                ) : (
                    <>
                        <div className="relative aspect-video rounded-lg border overflow-hidden group bg-card">
                            <Image
                                src={imageUrl}
                                alt="Preview"
                                layout="fill"
                                objectFit="contain"
                                className="p-4"
                            />
                             {showDownload && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center flex-col gap-4">
                                    <CheckCircle className="h-16 w-16 text-white" />
                                    <h3 className="text-2xl font-bold text-white">Done!</h3>
                                </div>
                            )}
                            <Button
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={handleReset}
                                disabled={isConverting}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        {isConverting && (
                            <div className="space-y-2 mt-6">
                                <p>Converting to PDF...</p>
                                <Progress value={progress} />
                            </div>
                        )}
                        
                        {showDownload && (
                             <div className="text-center rounded-lg bg-card border p-8 mt-6">
                                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                                <h3 className="text-xl font-bold mb-2">Conversion Complete!</h3>
                                <p className="text-muted-foreground mb-4">Your image has been converted to a PDF document.</p>
                                <div className="flex gap-2 justify-center">
                                    <Button onClick={handleDownload}>Download PDF</Button>
                                    <Button variant="ghost" onClick={handleReset}>Convert another</Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
            {imageUrl && !showDownload && !isConverting && (
                <CardFooter className="flex gap-2 mt-6 p-0">
                    <Button onClick={handleConvert} disabled={isConverting}>
                        {isConverting ? 'Converting...' : 'Convert to PDF'}
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
};

export default ImageToPdf;
