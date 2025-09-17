"use client";

import { useState, useRef, ChangeEvent } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import Image from 'next/image';

const ImageCompressor = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState(0.7);
  const [isCompressing, setIsCompressing] = useState(false);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalFile(file);
      setOriginalUrl(URL.createObjectURL(file));
      setOriginalSize(file.size);
      setCompressedUrl(null);
      setCompressedSize(0);
    }
  };

  const handleCompress = () => {
    if (!originalFile) return;

    setIsCompressing(true);
    setProgress(0);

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

        // Simulate progress
        let currentProgress = 0;
        const interval = setInterval(() => {
          currentProgress += 10;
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
        }, 100);
      };
    };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Image Compressor</CardTitle>
        <CardDescription>Upload an image and adjust the quality to compress it. The output format is JPEG.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid w-full max-w-sm items-center gap-1.5">
          <Label htmlFor="picture">Image</Label>
          <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} />
        </div>

        {originalUrl && (
          <>
            <div className="space-y-2">
              <Label>Quality: {Math.round(quality * 100)}%</Label>
              <Slider value={[quality * 100]} max={100} step={1} onValueChange={(val) => setQuality(val[0] / 100)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="font-semibold">Original Image</h3>
                <Image src={originalUrl} alt="Original" width={400} height={300} className="rounded-md object-contain border" />
                <p className="text-sm text-muted-foreground">Size: {(originalSize / 1024).toFixed(2)} KB</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">Compressed Image</h3>
                {isCompressing ? (
                  <div className="flex flex-col items-center justify-center h-[300px] border rounded-md">
                    <Progress value={progress} className="w-3/4" />
                    <p className="mt-2 text-sm text-muted-foreground">Compressing...</p>
                  </div>
                ) : compressedUrl ? (
                  <>
                    <Image src={compressedUrl} alt="Compressed" width={400} height={300} className="rounded-md object-contain border" />
                    <p className="text-sm text-muted-foreground">Size: {(compressedSize / 1024).toFixed(2)} KB</p>
                    <p className="text-sm font-bold text-green-600">
                      Reduction: {(((originalSize - compressedSize) / originalSize) * 100).toFixed(2)}%
                    </p>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-[300px] border rounded-md bg-muted/50">
                    <p className="text-muted-foreground">Compressed image will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button onClick={handleCompress} disabled={!originalFile || isCompressing}>
          {isCompressing ? 'Compressing...' : 'Compress'}
        </Button>
        {compressedUrl && (
          <Button asChild variant="outline">
            <a href={compressedUrl} download={`compressed-image.jpg`}>Download</a>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default ImageCompressor;
