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
  const [isDone, setIsDone] = useState(false);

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
    setIsDone(false);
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
    setIsDone(false);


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
                setIsDone(true);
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
    setIsDone(false);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }
  
  const reduction = originalSize > 0 ? (((originalSize - compressedSize) / originalSize) * 100).toFixed(0) : 0;

  if (originalUrl) {
      return (
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">Image Compressor</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">Reduce image file sizes with optimal quality.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8">
                 <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2 flex flex-col">
                        <h3 className="font-semibold text-muted-foreground">Original</h3>
                        <div className="aspect-video relative rounded-md border overflow-hidden bg-card">
                           <Image src={originalUrl} alt="Original" layout="fill" objectFit="contain" className="p-4" />
                        </div>
                        <p className="text-sm text-muted-foreground">Size: {(originalSize / 1024).toFixed(2)} KB</p>
                      </div>
                      <div className="space-y-2 flex flex-col">
                        <h3 className="font-semibold text-muted-foreground">Compressed</h3>
                        <div className="aspect-video relative rounded-md border overflow-hidden bg-card">
                           {isCompressing ? (
                            <div className="flex flex-col items-center justify-center h-full">
                                <Progress value={progress} className="w-3/4" />
                                <p className="mt-2 text-sm text-muted-foreground">Compressing...</p>
                            </div>
                            ) : compressedUrl ? (
                            <>
                                <Image src={compressedUrl} alt="Compressed" layout="fill" objectFit="contain" className="p-4" />
                                {isDone && (
                                     <div className="absolute inset-0 bg-black/50 flex items-center justify-center flex-col gap-4">
                                        <CheckCircle className="h-16 w-16 text-white" />
                                        <h3 className="text-2xl font-bold text-white">Done!</h3>
                                    </div>
                                )}
                            </>
                            ) : (
                            <div className="flex items-center justify-center h-full bg-muted/20">
                                <p className="text-muted-foreground">Compressed image will appear here</p>
                            </div>
                            )}
                        </div>

                        {compressedUrl && (
                          <>
                            <p className="text-sm text-muted-foreground">Size: {(compressedSize / 1024).toFixed(2)} KB</p>
                            <p className="text-sm font-bold text-primary">
                              Reduction: {reduction}%
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                     {!isDone && !isCompressing && (
                       <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>Quality: {Math.round(quality * 100)}%</Label>
                            <Slider disabled={isCompressing} value={[quality * 100]} max={100} step={1} onValueChange={(val) => setQuality(val[0] / 100)} />
                          </div>
                      </div>
                    )}
                    {isDone && (
                      <div className="text-center rounded-lg bg-card border p-8">
                        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold mb-2">Compression Complete</h3>
                        <p className="text-muted-foreground mb-4">Your image has been compressed by {reduction}%. Ready to download!</p>
                        <div className="flex gap-2 justify-center">
                          <Button onClick={handleDownload}>Download Image</Button>
                          <Button variant="ghost" onClick={handleReset}>Compress another</Button>
                        </div>
                      </div>
                    )}
                </div>
            </CardContent>
            {!isDone && (
              <CardFooter className="flex gap-2 mt-6 p-0">
                <Button onClick={handleCompress} disabled={!originalFile || isCompressing}>
                    {isCompressing ? 'Compressing...' : 'Compress Image'}
                </Button>
                <Button variant="ghost" onClick={handleReset} disabled={isCompressing}>Use another image</Button>
              </CardFooter>
            )}
        </Card>
      )
  }

  return (
    <Card className="bg-transparent border-0 shadow-none">
        <CardHeader className="p-0">
            <CardTitle className="text-3xl font-bold tracking-tight">Image Compressor</CardTitle>
            <CardDescription className="text-muted-foreground mt-2">Reduce image file sizes with optimal quality.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 mt-8">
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
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
        </CardContent>
    </Card>
  );
};

export default ImageCompressor;
