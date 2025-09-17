"use client";

import { useState, ChangeEvent } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { FileText } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { Textarea } from '../ui/textarea';

const PdfSplitter = () => {
    const [file, setFile] = useState<File | null>(null);
    const [pageRanges, setPageRanges] = useState('');
    const [isSplitting, setIsSplitting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const { toast } = useToast();

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);
            setPageRanges('');
            setTotalPages(0);
            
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
    };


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

            if (pageIndices.length === 0) {
                 toast({ title: "Invalid page range", variant: "destructive" });
                 setIsSplitting(false);
                 return;
            }

            const subDoc = await PDFDocument.create();
            const copiedPages = await subDoc.copyPages(pdfDoc, pageIndices);
            copiedPages.forEach(page => subDoc.addPage(page));
            
            setProgress(50);

            const subDocBytes = await subDoc.save();
            setProgress(100);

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

        } catch (error) {
             toast({
                title: "Split Failed",
                description: "There was an error while splitting the PDF.",
                variant: "destructive",
            });
        } finally {
            setIsSplitting(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>PDF Splitter</CardTitle>
                <CardDescription>Upload a PDF and specify pages or ranges to extract into a new document.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full items-center gap-1.5">
                    <Label htmlFor="pdf">PDF File</Label>
                    <Input id="pdf" type="file" accept=".pdf" onChange={handleFileChange} />
                </div>

                {file && (
                    <>
                        <div>
                            <h3 className="font-semibold mb-2">Selected File:</h3>
                            <div className="flex items-center justify-between p-2 border rounded-md">
                                <div className="flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-destructive" />
                                    <span className="text-sm font-medium truncate">{file.name} ({totalPages} pages)</span>
                                </div>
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
            <CardFooter>
                <Button onClick={handleSplit} disabled={isSplitting || !file}>
                    {isSplitting ? 'Splitting...' : 'Split PDF'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default PdfSplitter;
