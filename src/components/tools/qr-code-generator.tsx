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
    const [isPreparing, setIsPreparing] = useState(false);
    const [prepareProgress, setPrepareProgress] = useState(0);
    const [showDownload, setShowDownload] = useState(false);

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
        setQrCodeUrl('');
        setProgress(0);
        setShowDownload(false);
        setIsPreparing(false);
        setPrepareProgress(0);
        
        let currentProgress = 0;
        const interval = setInterval(() => {
          currentProgress += 5;
          setProgress(currentProgress);
          if (currentProgress >= 100) {
            clearInterval(interval);
            const encodedText = encodeURIComponent(text);
            setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?data=${encodedText}&size=250x250`);
            setIsGenerating(false);
          }
        }, 150);
    };

    const handlePrepareDownload = () => {
        if (!qrCodeUrl) return;
        
        setIsPreparing(true);
        setPrepareProgress(0);
        
        let currentProgress = 0;
        const interval = setInterval(async () => {
            currentProgress += 5;
            setPrepareProgress(currentProgress);
            if(currentProgress >= 100) {
                clearInterval(interval);
                setIsPreparing(false);
                setShowDownload(true);
            }
        }, 150);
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
    }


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
                        disabled={isGenerating || isPreparing}
                    />
                </div>
                
                {(isGenerating || (progress > 0 && progress < 100)) && (
                     <div className="space-y-2">
                        <Label>Generating...</Label>
                        <Progress value={progress} />
                    </div>
                )}
                
                {qrCodeUrl && !isGenerating && progress === 100 && (
                    <div className="flex flex-col items-center gap-4 pt-4">
                        <Image src={qrCodeUrl} alt="Generated QR Code" width={250} height={250} className="rounded-lg border" />
                    </div>
                )}

                 {isPreparing && (
                    <div className="space-y-2">
                        <Label>Preparing Download...</Label>
                        <Progress value={prepareProgress} />
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex-col items-start gap-4">
                 <div className="flex gap-2">
                    <Button onClick={handleGenerate} disabled={isGenerating || isPreparing}>
                        {isGenerating ? 'Generating...' : 'Generate QR Code'}
                    </Button>
                     {qrCodeUrl && !isGenerating && progress === 100 && !showDownload && (
                        <Button onClick={handlePrepareDownload} variant="outline" disabled={isPreparing}>
                            {isPreparing ? 'Preparing...' : 'Prepare Download'}
                        </Button>
                    )}
                    {showDownload && <Button onClick={handleDownload}>Download</Button>}
                </div>
            </CardFooter>
        </Card>
    );
};

export default QrCodeGenerator;
