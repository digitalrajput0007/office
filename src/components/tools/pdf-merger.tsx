"use client";

import { useState, ChangeEvent, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { FileText, X, CheckCircle, UploadCloud } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { Label } from '../ui/label';

const PdfMerger = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [isMerging, setIsMerging] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showDownload, setShowDownload] = useState(false);
    const [mergedPdfBytes, setMergedPdfBytes] = useState<Uint8Array | null>(null);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const pdfFiles = Array.from(e.target.files).filter(file => file.type === 'application/pdf');
            if (pdfFiles.length !== e.target.files.length) {
                toast({
                    title: "Invalid file type",
                    description: "Only PDF files are accepted.",
                    variant: "destructive",
                });
            }
            setFiles(prevFiles => [...prevFiles, ...pdfFiles].filter((v,i,a)=>a.findIndex(t=>(t.name === v.name))===i));
            setShowDownload(false);
            setMergedPdfBytes(null);
            setProgress(0);
        }
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleRemoveFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };
    
    const handleReset = () => {
        setFiles([]);
        setIsMerging(false);
        setProgress(0);
        setShowDownload(false);
        setMergedPdfBytes(null);
    }

    const handleMerge = async () => {
        if (files.length < 2) {
            toast({
                title: "Not enough files",
                description: "Please select at least two PDF files to merge.",
                variant: "destructive",
            });
            return;
        }
        setIsMerging(true);
        setProgress(0);

        try {
            let currentProgress = 0;
            const interval = setInterval(async () => {
                currentProgress += 100/60; // 3 seconds at 60fps
                setProgress(currentProgress);
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    
                    const mergedPdf = await PDFDocument.create();
            
                    for (let i = 0; i < files.length; i++) {
                        const file = files[i];
                        const pdfBytes = await file.arrayBuffer();
                        const pdf = await PDFDocument.load(pdfBytes);
                        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                        copiedPages.forEach((page) => mergedPdf.addPage(page));
                    }
                    const finalMergedPdfBytes = await mergedPdf.save();
                    setMergedPdfBytes(finalMergedPdfBytes);

                    toast({
                        title: "Merge Successful!",
                        description: "Your merged PDF is ready for download.",
                    });

                    setIsMerging(false);
                    setShowDownload(true);
                }
            }, 50);


        } catch (error) {
            console.error(error);
            toast({
                title: "Merge Failed",
                description: "There was an error while merging the PDFs.",
                variant: "destructive",
            });
            setIsMerging(false);
        }
    };
    
    const handleDownload = () => {
        if(!mergedPdfBytes) return;
        const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'merged.pdf';
        link.click();
        URL.revokeObjectURL(link.href);
    }

    return (
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">PDF Merger</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">Upload multiple PDF files to merge them into a single document.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="relative aspect-video w-full rounded-lg border overflow-hidden bg-muted/20 flex flex-col">
                        {files.length === 0 ? (
                           <div 
                                className="relative flex flex-col items-center justify-center w-full h-full cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className="text-center">
                                    <UploadCloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground mb-2 font-semibold">Click to upload PDFs</p>
                                    <p className="text-sm text-muted-foreground">Select multiple files</p>
                                </div>
                                <input ref={fileInputRef} id="pdfs" type="file" accept=".pdf" multiple onChange={handleFileChange} className="hidden" />
                            </div>
                        ) : (
                            <div className="p-4 space-y-2">
                                 <h3 className="font-semibold text-muted-foreground">Selected Files:</h3>
                                <ul className="space-y-2 max-h-[400px] overflow-y-auto p-1 rounded-lg border bg-card">
                                    {files.map((file, index) => (
                                        <li key={index} className="flex items-center justify-between p-2 border rounded-md bg-background">
                                            <div className="flex items-center gap-2 overflow-hidden">
                                                <FileText className="h-5 w-5 text-destructive flex-shrink-0" />
                                                <span className="text-sm font-medium truncate" title={file.name}>{file.name}</span>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 flex-shrink-0"
                                                onClick={() => handleRemoveFile(index)}
                                                disabled={isMerging}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                     <div className="rounded-lg bg-card border p-8 flex flex-col justify-center">
                        {files.length === 0 ? (
                            <div className='text-center text-muted-foreground'>
                                <p>Upload at least two PDFs to get started</p>
                            </div>
                        ) : isMerging ? (
                            <div className="space-y-4 text-center">
                                <p>Merging your PDFs...</p>
                                <Progress value={progress} />
                            </div>
                        ) : showDownload ? (
                            <div className="text-center">
                                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                                <h3 className="text-xl font-bold mb-2">Merge Complete!</h3>
                                <p className="text-muted-foreground mb-4">{files.length} PDFs have been merged into a single document.</p>
                                <div className="flex gap-2 justify-center">
                                    <Button onClick={handleDownload}>Download Merged PDF</Button>
                                    <Button variant="ghost" onClick={handleReset}>Merge more</Button>
                                </div>
                            </div>
                        ) : (
                           <div className="space-y-6">
                                <div className="grid w-full items-center gap-1.5">
                                    <Label htmlFor="pdfs">Add More PDF Files</Label>
                                    <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                                        <UploadCloud className="mr-2 h-4 w-4" />
                                        Browse Files
                                    </Button>
                                    <input ref={fileInputRef} id="pdfs" type="file" accept=".pdf" multiple onChange={handleFileChange} className="hidden" />
                                </div>
                                <p className='text-sm text-muted-foreground'>You have selected {files.length} files. Click merge to combine them.</p>
                               <Button onClick={handleMerge} disabled={isMerging || files.length < 2} className="w-full">
                                    {isMerging ? 'Merging...' : `Merge ${files.length} PDFs`}
                                </Button>
                           </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default PdfMerger;
