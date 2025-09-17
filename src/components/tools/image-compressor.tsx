"use client";

import { useState, useRef, ChangeEvent, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import Image from 'next/image';
import { UploadCloud, CheckCircle, X } from 'lucide-react';
import { Label } from '../ui/label';

const ImageCompressor = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState(0.7);
  const [isCompressing, setIsCompressing] = useState(false);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showResult, setShowResult] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setOriginalFile(file);
    setOriginalUrl(URL.createObjectURL(file));
    setOriginalSize(file.size);
    setCompressedUrl(null);
    setCompressedSize(0);
    setProgress(0);
    setShowResult(false);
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


  const handleCompress = () => {
    if (!originalFile) return;

    setIsCompressing(true);
    setProgress(0);
    setCompressedUrl(null);
    setShowResult(false);


    const reader = new FileReader();
    reader.readAsDataURL(originalFile);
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
          currentProgress += 100/60; // 3 seconds at 60fps
          setProgress(currentProgress);
          if (currentProgress >= 100) {
            clearInterval(interval);
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  const compressedBlobUrl = URL.createObjectURL(blob);
                  setCompressedUrl(compressedBlobUrl);
                  setCompressedSize(blob.size);
                }
                setIsCompressing(false);
                setShowResult(true);
              },
              'image/jpeg',
              quality
            );
          }
        }, 50); 
      };
    };
  };

  const handleDownload = () => {
    if (!compressedUrl) return;
    const link = document.createElement('a');
    link.href = compressedUrl;
    link.download = `compressed-image.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const handleReset = () => {
    setOriginalFile(null);
    setOriginalUrl(null);
    setCompressedUrl(null);
    setOriginalSize(0);
    setCompressedSize(0);
    setProgress(0);
    setShowResult(false);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }
  
  const reduction = originalSize > 0 ? (((originalSize - compressedSize) / originalSize) * 100).toFixed(0) : 0;

  return (
    <Card className="bg-transparent border-0 shadow-none">
        <CardHeader className="p-0">
            <CardTitle className="text-3xl font-bold tracking-tight">Image Compressor</CardTitle>
            <CardDescription className="text-muted-foreground mt-2">Reduce image file sizes with optimal quality.</CardDescription>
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
                                src={showResult && compressedUrl ? compressedUrl : originalUrl} 
                                alt={showResult ? "Compressed" : "Original"} 
                                layout="fill" 
                                objectFit="contain" 
                                className="p-4" 
                            />
                            <Button
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={handleReset}
                                disabled={isCompressing}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </>
                    )}
                </div>
                
                <div className="rounded-lg bg-card border p-8 flex flex-col justify-center">
                    {!originalFile ? (
                        <div className='text-center text-muted-foreground'>
                            <p>Upload an image to get started</p>
                        </div>
                    ) : isCompressing ? (
                        <div className="space-y-4 text-center">
                            <p>Compressing image...</p>
                            <Progress value={progress} />
                        </div>
                    ) : showResult ? (
                        <div className="text-center">
                            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold mb-2">Compression Complete</h3>
                            <p className="text-muted-foreground mb-4">Your image has been compressed by {reduction}%. Ready to download!</p>
                             <div className="text-sm text-muted-foreground mt-4 space-y-1">
                                <p>Original Size: {(originalSize / 1024).toFixed(2)} KB</p>
                                <p>Compressed Size: {(compressedSize / 1024).toFixed(2)} KB</p>
                            </div>
                            <div className="flex gap-2 justify-center mt-6">
                              <Button onClick={handleDownload}>Download Image</Button>
                              <Button variant="ghost" onClick={handleReset}>Compress another</Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold mb-2">File Information</h3>
                                <div className="text-sm text-muted-foreground space-y-1">
                                    <p>Name: {originalFile.name}</p>
                                    <p>Size: {(originalFile.size / 1024).toFixed(2)} KB</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Quality: {Math.round(quality * 100)}%</Label>
                                <Slider disabled={isCompressing} value={[quality * 100]} max={100} step={1} onValueChange={(val) => setQuality(val[0] / 100)} />
                            </div>
                            <Button onClick={handleCompress} disabled={!originalFile || isCompressing} className="w-full">
                                {isCompressing ? 'Compressing...' : 'Compress Image'}
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </CardContent>
    </Card>
  );
};

export default ImageCompressor;
