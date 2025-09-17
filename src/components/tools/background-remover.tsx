"use client";

import { useState, useRef, ChangeEvent, MouseEvent } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Wand2 } from 'lucide-react';

const BackgroundRemover = () => {
    const [file, setFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [tolerance, setTolerance] = useState(20);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { toast } = useToast();

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            const url = URL.createObjectURL(selectedFile);
            setImageUrl(url);
            
            const img = new Image();
            img.src = url;
            img.onload = () => {
                const canvas = canvasRef.current;
                if (canvas) {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0);
                }
            };
        }
    };

    const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const pixel = ctx.getImageData(x, y, 1, 1).data;
        const [r, g, b] = pixel;

        removeColor(r, g, b);
        toast({ title: "Magic wand applied!", description: `Removed color (${r}, ${g}, ${b}) and similar shades.` });
    };

    const removeColor = (targetR: number, targetG: number, targetB: number) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d', { willReadFrequently: true });
        if (!ctx || !canvas) return;

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            const distance = Math.sqrt(
                Math.pow(r - targetR, 2) + Math.pow(g - targetG, 2) + Math.pow(b - targetB, 2)
            );

            if (distance < tolerance) {
                data[i + 3] = 0; // Set alpha to 0
            }
        }
        ctx.putImageData(imageData, 0, 0);
    };
    
    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = 'image-no-bg.png';
            link.click();
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Background Remover</CardTitle>
                <CardDescription>A simple, client-side tool. Upload an image, then click a color to make it transparent.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="bg-remove-image">Image</Label>
                    <Input id="bg-remove-image" type="file" accept="image/*" onChange={handleFileChange} />
                </div>
                {imageUrl && (
                    <>
                        <div className="space-y-2">
                            <Label>Tolerance: {tolerance}</Label>
                            <Slider value={[tolerance]} max={100} step={1} onValueChange={(val) => setTolerance(val[0])} />
                        </div>
                        <div className="flex flex-col items-center gap-2">
                             <div className="flex items-center gap-2 text-primary p-2 bg-primary/10 rounded-md">
                                <Wand2 className="h-5 w-5"/>
                                <p className="font-medium">Click on the image to remove a color</p>
                            </div>
                            <canvas
                                ref={canvasRef}
                                onClick={handleCanvasClick}
                                className="cursor-crosshair rounded-md border max-w-full h-auto"
                            />
                        </div>
                    </>
                )}
            </CardContent>
            <CardFooter>
                 <Button onClick={handleDownload} disabled={!imageUrl}>Download Image</Button>
            </CardFooter>
        </Card>
    );
};

export default BackgroundRemover;
