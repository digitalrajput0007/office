"use client";

import { useState, ChangeEvent, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { FileText, UploadCloud, X } from 'lucide-react';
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

    const processFile = async (selectedFile: File) => {
         if (selectedFile.type !== 'application/pdf') {
            toast({ title: "Invalid file type", description: "Please upload a PDF file.", variant: "destructive" });
            return;
        }
        setFile(selectedFile);
        setPageRanges('');
        setTotalPages(0);
        setProgress(0);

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

        try {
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
            
            let currentProgress = 0;
            const interval = setInterval(async () => {
                currentProgress += 5;
                setProgress(currentProgress);
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    
                    const subDocBytes = await subDoc.save();
                    const blob = new Blob([subDocBytes], { type: 'application/pdf' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = `split-${file.name}`;
                    link.click();
                    URL.revokeObjectURL(link.href);

                     toast({
                        title: "Split Successful!",
                        description: "Your new PDF has been downloaded.",
                    });
                    
                    setIsSplitting(false);
                }
            }, 150);

        } catch (error) {
             toast({
                title: "Split Failed",
                description: "There was an error while splitting the PDF.",
                variant: "destructive",
            });
             setIsSplitting(false);
        }
    };
    
    const handleReset = () => {
        setFile(null);
        setTotalPages(0);
        setPageRanges('');
        setProgress(0);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>PDF Splitter</CardTitle>
                <CardDescription>Upload a PDF and specify pages or ranges to extract into a new document.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 {!file ? (
                     <div 
                        className="relative flex flex-col items-center justify-center w-full h-[450px] border-2 border-dashed border-muted rounded-lg cursor-pointer"
                        onDragOver={onDragOver}
                        onDrop={onDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                      <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground mb-2">Drag & drop your PDF here</p>
                      <Button variant="outline" type="button">Browse File</Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </div>
                 ) : (
                    <>
                        <div>
                            <h3 className="font-semibold mb-2">Selected File:</h3>
                            <div className="flex items-center justify-between p-2 border rounded-md">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <FileText className="h-5 w-5 text-destructive flex-shrink-0" />
                                    <span className="text-sm font-medium truncate" title={file.name}>{file.name} ({totalPages} pages)</span>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 flex-shrink-0"
                                    onClick={handleReset}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="page-ranges">Pages to extract</Label>
                             <Textarea
                                id="page-ranges"
                                placeholder="e.g., 1-3, 5, 7-9"
                                value={pageRanges}
                                onChange={(e) => setPageRanges(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Use commas to separate page numbers or ranges (e.g., 1, 3-5, 8).
                            </p>
                        </div>
                    </>
                )}
                
                {isSplitting && (
                     <div className="space-y-2">
                        <Label>Splitting...</Label>
                        <Progress value={progress} />
                        <p className="text-sm text-muted-foreground text-center">{Math.round(progress)}%</p>
                    </div>
                )}
            </CardContent>
             {file && (
                <CardFooter>
                    <Button onClick={handleSplit} disabled={isSplitting || !file}>
                        {isSplitting ? 'Splitting...' : 'Split PDF'}
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
};

export default PdfSplitter;
