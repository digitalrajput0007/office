"use client";

import { useState, ChangeEvent, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { FileText, UploadCloud, X, CheckCircle } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { Textarea } from '../ui/textarea';

const PdfSplitter = () => {
    const [file, setFile] = useState<File | null>(null);
    const [pageRanges, setPageRanges] = useState('');
    const [isSplitting, setIsSplitting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showDownload, setShowDownload] = useState(false);
    const [splitPdfBytes, setSplitPdfBytes] = useState<Uint8Array | null>(null);


    const processFile = async (selectedFile: File) => {
         if (selectedFile.type !== 'application/pdf') {
            toast({ title: "Invalid file type", description: "Please upload a PDF file.", variant: "destructive" });
            return;
        }
        setFile(selectedFile);
        setPageRanges('');
        setTotalPages(0);
        setProgress(0);
        setShowDownload(false);
        setSplitPdfBytes(null);

        try {
            const pdfBytes = await selectedFile.arrayBuffer();
            const pdf = await PDFDocument.load(pdfBytes);
            setTotalPages(pdf.getPageCount());
            setPageRanges(`1-${pdf.getPageCount()}`);
        } catch(e) {
             toast({
                title: "Invalid PDF",
                description: "Could not read the selected PDF file.",
                variant: "destructive",
            });
            setFile(null);
        }
    }

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            await processFile(e.target.files[0]);
        }
    };
    
    const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const onDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            await processFile(e.dataTransfer.files[0]);
        }
    }, []);


    const handleSplit = async () => {
        if (!file) {
            toast({
                title: "No file selected",
                description: "Please select a PDF file to split.",
                variant: "destructive",
            });
            return;
        }

        setIsSplitting(true);
        setProgress(0);
        setShowDownload(false);

        try {

            let currentProgress = 0;
            const interval = setInterval(async () => {
                currentProgress += 100/60; // 3 seconds at 60fps
                setProgress(currentProgress);
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    
                    const pdfBytes = await file.arrayBuffer();
                    const pdfDoc = await PDFDocument.load(pdfBytes);
                    const pageIndices: number[] = [];

                    const ranges = pageRanges.split(',').map(r => r.trim());
                    for (const range of ranges) {
                        if (range.includes('-')) {
                            const [start, end] = range.split('-').map(Number);
                            if (start > 0 && end <= totalPages && start <= end) {
                                for (let i = start; i <= end; i++) {
                                    pageIndices.push(i - 1);
                                }
                            }
                        } else {
                            const pageNum = Number(range);
                            if (pageNum > 0 && pageNum <= totalPages) {
                                pageIndices.push(pageNum - 1);
                            }
                        }
                    }

                    const uniqueIndices = [...new Set(pageIndices)];

                    if (uniqueIndices.length === 0) {
                        toast({ title: "Invalid page range", description: "Please specify valid pages to extract.", variant: "destructive" });
                        setIsSplitting(false);
                        return;
                    }

                    const subDoc = await PDFDocument.create();
                    const copiedPages = await subDoc.copyPages(pdfDoc, uniqueIndices);
                    copiedPages.forEach(page => subDoc.addPage(page));
                    
                    const subDocBytes = await subDoc.save();
                    setSplitPdfBytes(subDocBytes);
                    
                    toast({
                        title: "Split Successful!",
                        description: "Your new PDF has been created.",
                    });
                    
                    setIsSplitting(false);
                    setShowDownload(true);
                }
            }, 50);

        } catch (error) {
             toast({
                title: "Split Failed",
                description: "There was an error while splitting the PDF.",
                variant: "destructive",
            });
             setIsSplitting(false);
        }
    };
    
    const handleDownload = () => {
        if (!splitPdfBytes || !file) return;
        const blob = new Blob([splitPdfBytes], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `split-${file.name}`;
        link.click();
        URL.revokeObjectURL(link.href);
    }
    
    const handleReset = () => {
        setFile(null);
        setTotalPages(0);
        setPageRanges('');
        setProgress(0);
        setIsSplitting(false);
        setShowDownload(false);
        setSplitPdfBytes(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">PDF Splitter</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">Upload a PDF and specify pages or ranges to extract into a new document.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="relative aspect-video w-full rounded-lg border overflow-hidden bg-muted/20 flex items-center justify-center">
                         {!file ? (
                            <div 
                                className="relative flex flex-col items-center justify-center w-full h-full cursor-pointer"
                                onDragOver={onDragOver}
                                onDrop={onDrop}
                                onClick={() => fileInputRef.current?.click()}
                            >
                            <div className="text-center">
                                <UploadCloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <p className="text-muted-foreground mb-2 font-semibold">Click to upload or drag and drop</p>
                                <p className="text-sm text-muted-foreground">Only PDF files are accepted</p>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                            </div>
                        ) : (
                            <div className="p-4 rounded-lg bg-card text-center">
                                <FileText className="h-16 w-16 text-destructive mx-auto mb-4" />
                                <h3 className="font-semibold mb-2" title={file.name}>{file.name}</h3>
                                <p className="text-sm text-muted-foreground">{totalPages} pages</p>
                                 <Button
                                    variant="destructive"
                                    size="icon"
                                    className="absolute top-2 right-2 h-7 w-7"
                                    onClick={handleReset}
                                    disabled={isSplitting}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                     <div className="rounded-lg bg-card border p-8 flex flex-col justify-center">
                         {!file ? (
                             <div className='text-center text-muted-foreground'>
                                <p>Upload a PDF to get started</p>
                            </div>
                         ) : isSplitting ? (
                            <div className="space-y-4 text-center">
                                <p>Splitting your PDF...</p>
                                <Progress value={progress} />
                            </div>
                        ) : showDownload ? (
                            <div className="text-center">
                                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                                <h3 className="text-xl font-bold mb-2">Split Complete!</h3>
                                <p className="text-muted-foreground mb-4">Your PDF has been split according to your selection.</p>
                                <div className="flex gap-2 justify-center">
                                    <Button onClick={handleDownload}>Download Split PDF</Button>
                                    <Button variant="ghost" onClick={handleReset}>Split another</Button>
                                </div>
                           </div>
                        ) : (
                           <div className="space-y-6">
                               <div className="space-y-1.5">
                                    <Label htmlFor="page-ranges">Pages to extract</Label>
                                    <Textarea
                                        id="page-ranges"
                                        placeholder="e.g., 1-3, 5, 7-9"
                                        value={pageRanges}
                                        onChange={(e) => setPageRanges(e.target.value)}
                                        disabled={isSplitting}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Use commas to separate page numbers or ranges (e.g., 1, 3-5, 8).
                                    </p>
                                </div>
                                <Button onClick={handleSplit} disabled={isSplitting || !file} className="w-full">
                                    {isSplitting ? 'Splitting...' : 'Split PDF'}
                                </Button>
                           </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default PdfSplitter;
