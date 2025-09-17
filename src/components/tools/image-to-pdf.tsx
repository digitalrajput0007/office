
"use client";

import { useState, useRef, ChangeEvent, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, X } from 'lucide-react';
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
    const [isPreparing, setIsPreparing] = useState(false);
    const [prepareProgress, setPrepareProgress] = useState(0);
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

            let currentProgress = 0;
            const interval = setInterval(() => {
                currentProgress += 5;
                setProgress(currentProgress);
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    setIsConverting(false);
                    toast({
                        title: "Conversion Complete!",
                        description: "Your PDF is ready for download.",
                    });
                }
            }, 150);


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
    
    const handlePrepareDownload = () => {
        if (!pdfBytes) return;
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
        setIsPreparing(false);
        setPrepareProgress(0);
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
                    <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-2">Drag & drop your image here, or click to browse</p>
                    <Button variant="outline" type="button" className="bg-transparent text-primary-foreground hover:bg-primary/5 hover:text-primary-foreground">Browse File</Button>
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
                        <div className="relative aspect-video rounded-lg border overflow-hidden group bg-muted/20">
                            <Image
                                src={imageUrl}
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
                        {(isConverting || (progress > 0 && progress < 100)) && (
                            <div className="space-y-2 mt-6">
                                <p>Converting...</p>
                                <Progress value={progress} />
                            </div>
                        )}
                        {isPreparing && (
                            <div className="space-y-2 mt-6">
                                <Label>Preparing Download...</Label>
                                <Progress value={prepareProgress} />
                            </div>
                        )}
                        {pdfBytes && !isConverting && progress === 100 && (
                             <div className="mt-6 text-center">
                                <h3 className="text-lg font-semibold mb-2">Conversion Successful!</h3>
                                <p className="text-muted-foreground mb-4">Your PDF is ready to be downloaded.</p>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
            {imageUrl && (
                <CardFooter className="flex gap-2 mt-6 p-0">
                    {!pdfBytes && (
                        <Button onClick={handleConvert} disabled={isConverting}>
                            {isConverting ? 'Converting...' : 'Convert to PDF'}
                        </Button>
                    )}
                    {pdfBytes && !isConverting && !showDownload && (
                         <Button onClick={handlePrepareDownload} disabled={isPreparing || showDownload}>
                            {isPreparing ? 'Preparing...' : 'Prepare Download'}
                        </Button>
                    )}
                    {showDownload && (
                        <Button onClick={handleDownload}>
                            Download PDF
                        </Button>
                    )}
                </CardFooter>
            )}
        </Card>
    );
};

export default ImageToPdf;
