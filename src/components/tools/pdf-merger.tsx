"use client";

import { useState, ChangeEvent } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { FileText, X } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

const PdfMerger = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [isMerging, setIsMerging] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();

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
            setFiles(pdfFiles);
        }
    };

    const handleRemoveFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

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
            const mergedPdf = await PDFDocument.create();
            
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const pdfBytes = await file.arrayBuffer();
                const pdf = await PDFDocument.load(pdfBytes);
                const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                copiedPages.forEach((page) => mergedPdf.addPage(page));
                setProgress(((i + 1) / files.length) * 100);
            }

            const mergedPdfBytes = await mergedPdf.save();
            
            const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'merged.pdf';
            link.click();
            URL.revokeObjectURL(link.href);

            toast({
                title: "Merge Successful!",
                description: "Your merged PDF has been downloaded.",
            });

        } catch (error) {
            console.error(error);
            toast({
                title: "Merge Failed",
                description: "There was an error while merging the PDFs.",
                variant: "destructive",
            });
        } finally {
            setIsMerging(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>PDF Merger</CardTitle>
                <CardDescription>Upload multiple PDF files to merge them into a single document.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full items-center gap-1.5">
                    <Label htmlFor="pdfs">PDF Files</Label>
                    <Input id="pdfs" type="file" accept=".pdf" multiple onChange={handleFileChange} />
                </div>

                {files.length > 0 && (
                    <div>
                        <h3 className="font-semibold mb-2">Selected Files (in order of merging):</h3>
                        <ul className="space-y-2">
                            {files.map((file, index) => (
                                <li key={index} className="flex items-center justify-between p-2 border rounded-md">
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-destructive" />
                                        <span className="text-sm font-medium truncate">{file.name}</span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => handleRemoveFile(index)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                
                {isMerging && (
                     <div className="space-y-2">
                        <Label>Merging...</Label>
                        <Progress value={progress} />
                        <p className="text-sm text-muted-foreground text-center">{Math.round(progress)}%</p>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handleMerge} disabled={isMerging || files.length < 2}>
                    {isMerging ? 'Merging...' : 'Merge PDFs'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default PdfMerger;
