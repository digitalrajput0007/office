"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

const QrCodeGenerator = () => {
    const [text, setText] = useState('');
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isGenerating) {
            setProgress(0);
            const totalDuration = 3000;
            const interval = 50;
            const increment = (interval / totalDuration) * 100;
            
            timer = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(timer);
                        const encodedText = encodeURIComponent(text);
                        setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?data=${encodedText}&size=250x250`);
                        setIsGenerating(false);
                        return 100;
                    }
                    return prev + increment;
                });
            }, interval);
        }
        return () => clearInterval(timer);
    }, [isGenerating, text]);

    const handleGenerate = () => {
        if (!text.trim()) {
            toast({
                title: "Input required",
                description: "Please enter some text or a URL to generate a QR code.",
                variant: "destructive",
            });
            return;
        }
        setIsGenerating(true);
    };
    
    const handleDownload = async () => {
        if (!qrCodeUrl) return;
        try {
            const response = await fetch(qrCodeUrl);
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = 'qrcode.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            toast({
                title: "Download failed",
                description: "Could not download the QR code image.",
                variant: "destructive",
            });
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>QR Code Generator</CardTitle>
                <CardDescription>Enter any text or URL to generate a scannable QR code.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid w-full gap-1.5">
                    <Label htmlFor="message">Text or URL</Label>
                    <Textarea
                        placeholder="e.g., https://example.com"
                        id="message"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                </div>
                
                {isGenerating && (
                     <div className="space-y-2">
                        <Label>Generating...</Label>
                        <Progress value={progress} />
                    </div>
                )}
                
                {qrCodeUrl && !isGenerating && (
                    <div className="flex flex-col items-center gap-4">
                        <Image src={qrCodeUrl} alt="Generated QR Code" width={250} height={250} className="rounded-lg border" />
                        <Button onClick={handleDownload} variant="outline">Download QR Code</Button>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handleGenerate} disabled={isGenerating}>
                    {isGenerating ? 'Generating...' : 'Generate QR Code'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default QrCodeGenerator;
