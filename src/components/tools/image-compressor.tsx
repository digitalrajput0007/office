"use client";

import { useState, useRef, ChangeEvent, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import Image from 'next/image';
import { UploadCloud } from 'lucide-react';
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
          currentProgress += 5;
          setProgress(currentProgress);
          if (currentProgress >= 100) {
            clearInterval(interval);
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  const compressedUrl = URL.createObjectURL(blob);
                  setCompressedUrl(compressedUrl);
                  setCompressedSize(blob.size);
                }
                setIsCompressing(false);
              },
              'image/jpeg',
              quality
            );
          }
        }, 150); // 3 seconds total
      };
    };
  };

  const handleReset = () => {
    setOriginalFile(null);
    setOriginalUrl(null);
    setCompressedUrl(null);
    setOriginalSize(0);
    setCompressedSize(0);
    setProgress(0);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  if (originalUrl) {
      return (
        <Card>
            <CardContent className="pt-6">
                 <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2 flex flex-col">
                        <h3 className="font-semibold">Original</h3>
                        <div className="aspect-video relative rounded-md border overflow-hidden">
                           <Image src={originalUrl} alt="Original" layout="fill" objectFit="contain" className="p-4" />
                        </div>
                        <p className="text-sm text-muted-foreground">Size: {(originalSize / 1024).toFixed(2)} KB</p>
                      </div>
                      <div className="space-y-2 flex flex-col">
                        <h3 className="font-semibold">Compressed</h3>
                        {isCompressing || (progress > 0 && progress < 100) ? (
                          <div className="flex flex-col items-center justify-center h-full border rounded-md">
                            <Progress value={progress} className="w-3/4" />
                            <p className="mt-2 text-sm text-muted-foreground">Compressing...</p>
                          </div>
                        ) : compressedUrl ? (
                          <>
                             <div className="aspect-video relative rounded-md border overflow-hidden">
                                <Image src={compressedUrl} alt="Compressed" layout="fill" objectFit="contain" className="p-4" />
                             </div>
                             <p className="text-sm text-muted-foreground">Size: {(compressedSize / 1024).toFixed(2)} KB</p>
                             <p className="text-sm font-bold text-primary">
                              Reduction: {originalSize > 0 ? (((originalSize - compressedSize) / originalSize) * 100).toFixed(2) : 0}%
                            </p>
                          </>
                        ) : (
                          <div className="flex items-center justify-center h-full border rounded-md bg-muted/20 aspect-video">
                            <p className="text-muted-foreground">Compressed image will appear here</p>
                          </div>
                        )}
                      </div>
                    </div>
                     <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Quality: {Math.round(quality * 100)}%</Label>
                          <Slider disabled={isCompressing} value={[quality * 100]} max={100} step={1} onValueChange={(val) => setQuality(val[0] / 100)} />
                        </div>
                        <div className="flex gap-2">
                           <Button onClick={handleCompress} disabled={!originalFile || isCompressing}>
                              {isCompressing ? 'Compressing...' : 'Compress'}
                            </Button>
                            {compressedUrl && !isCompressing && (
                              <Button asChild variant="outline">
                                <a href={compressedUrl} download={`compressed-image.jpg`}>Download</a>
                              </Button>
                            )}
                             <Button variant="link" onClick={handleReset}>Use another image</Button>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
      )
  }

  return (
    <Card>
        <CardContent className="pt-6">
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

export default ImageCompressor;
