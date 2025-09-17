"use client";

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { diffLines } from 'diff';

type DiffLine = {
    value: string;
    added?: boolean;
    removed?: boolean;
};

const DiffChecker = () => {
    const [text1, setText1] = useState('');
    const [text2, setText2] = useState('');

    const diffResult = useMemo(() => {
        if (!text1 && !text2) return null;
        return diffLines(text1, text2);
    }, [text1, text2]);

    return (
        <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-bold tracking-tight">Diff Checker</CardTitle>
                <CardDescription className="text-muted-foreground mt-2">Paste two blocks of text to see the differences.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-8 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <Label htmlFor="text1">Original Text</Label>
                        <Textarea id="text1" value={text1} onChange={(e) => setText1(e.target.value)} className="h-80 font-mono bg-card border rounded-lg" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="text2">Changed Text</Label>
                        <Textarea id="text2" value={text2} onChange={(e) => setText2(e.target.value)} className="h-80 font-mono bg-card border rounded-lg" />
                    </div>
                </div>

                {diffResult && (
                    <div>
                        <h3 className="font-semibold mb-2">Differences:</h3>
                        <pre className="p-4 rounded-lg bg-card border overflow-x-auto text-sm">
                            <code>
                                {diffResult.map((part, index) => {
                                    const classes = part.added 
                                        ? 'bg-green-500/20' 
                                        : part.removed 
                                            ? 'bg-red-500/20' 
                                            : 'text-muted-foreground';
                                    const sign = part.added ? '+' : part.removed ? '-' : ' ';
                                    
                                    return (
                                        <div key={index} className={`${classes}`}>
                                            {part.value.split('\n').filter(line => line).map((line, i) => (
                                                 <div key={i}>
                                                    <span className="w-4 inline-block select-none">{sign}</span>
                                                    <span>{line}</span>
                                                 </div>
                                            ))}
                                        </div>
                                    )
                                })}
                            </code>
                        </pre>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default DiffChecker;
