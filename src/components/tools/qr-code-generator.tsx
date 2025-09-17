"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { CheckCircle } from 'lucide-react';

const QrCodeGenerator = () => {
    const [text, setText] = useState('');
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();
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
        
        let currentProgress = 0;
        const interval = setInterval(() => {
          currentProgress += 100/60; // 3 seconds at 60fps
          setProgress(currentProgress);
          if (currentProgress >= 100) {
            clearInterval(interval);
            const encodedText = encodeURIComponent(text);
            setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?data=${encodedText}&size=250x250`);
            setIsGenerating(false);
            setShowDownload(true);
          }
        }, 50);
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
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">QR Code Generator</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">Enter any text or URL to generate a scannable QR code.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8">
                <div className="grid w-full gap-1.5">
                    <Label htmlFor="message">Text or URL</Label>
                    <Textarea
                        placeholder="e.g., https://example.com"
                        id="message"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        disabled={isGenerating}
                        className="min-h-[120px]"
                    />
                </div>
                
                {isGenerating && (
                     <div className="space-y-2 mt-6">
                        <p>Generating QR Code...</p>
                        <Progress value={progress} />
                    </div>
                )}
                
                {showDownload && qrCodeUrl && (
                    <div className="text-center rounded-lg bg-card border p-8 mt-6">
                        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold mb-2">QR Code Ready!</h3>
                        <div className="flex flex-col items-center gap-4 pt-4">
                            <Image src={qrCodeUrl} alt="Generated QR Code" width={200} height={200} className="rounded-lg border bg-white p-2" />
                        </div>
                        <div className="flex gap-2 justify-center mt-6">
                            <Button onClick={handleDownload}>Download PNG</Button>
                            <Button variant="ghost" onClick={() => { setText(''); setQrCodeUrl(''); setShowDownload(false); }}>Generate another</Button>
                        </div>
                   </div>
                )}
            </CardContent>
            {!showDownload && (
                <CardFooter className="mt-6 p-0">
                    <Button onClick={handleGenerate} disabled={isGenerating || !text.trim()}>
                        {isGenerating ? 'Generating...' : 'Generate QR Code'}
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
};

export default QrCodeGenerator;
