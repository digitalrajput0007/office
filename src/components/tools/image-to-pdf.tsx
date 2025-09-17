"use client";

import { useState, useRef, ChangeEvent, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, X } from 'lucide-react';
import Image from 'next/image';
import { Label } from '../ui/label';
import { PDFDocument } from 'pdf-lib';

const ImageToPdf = () => {
    const [file, setFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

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
        
        try {
            const imageBytes = await file.arrayBuffer();
            const pdfDoc = await PDFDocument.create();
            const image = await pdfDoc.embedJpg(imageBytes);
            
            const page = pdfDoc.addPage([image.width, image.height]);
            page.drawImage(image, {
                x: 0,
                y: 0,
                width: image.width,
                height: image.height,
            });

            const pdfBytes = await pdfDoc.save();

            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `${file.name.split('.')[0]}.pdf`;
            link.click();

            toast({
                title: "Conversion Successful!",
                description: "Your PDF has been downloaded.",
            });

        } catch (error) {
            console.error(error);
             toast({
                title: "Conversion Failed",
                description: "There was an error converting the image to PDF.",
                variant: "destructive",
            });
        }


        setIsConverting(false);
    };

    const handleReset = () => {
        setFile(null);
        setImageUrl(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }
    
    if (imageUrl && file) {
         return (
             <Card>
                <CardHeader>
                    <CardTitle>Image to PDF</CardTitle>
                    <CardDescription>Convert your JPG, PNG, and other images to a PDF document.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-8 items-start">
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
                        <div className="flex flex-col justify-center h-full space-y-6">
                            <div>
                                <h3 className="text-lg font-semibold mb-2">File Information</h3>
                                <div className="text-sm text-muted-foreground space-y-1">
                                    <p><span className="font-medium text-foreground">Name:</span> {file.name}</p>
                                    <p><span className="font-medium text-foreground">Size:</span> {(file.size / 1024).toFixed(2)} KB</p>
                                </div>
                            </div>
                            <Button size="lg" onClick={handleConvert} disabled={isConverting}>
                                {isConverting ? 'Converting...' : 'Convert to PDF'}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Image to PDF</CardTitle>
                <CardDescription>Convert your JPG, PNG, and other images to a PDF document.</CardDescription>
            </CardHeader>
            <CardContent>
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
            </CardContent>
        </Card>
    );
};

export default ImageToPdf;
