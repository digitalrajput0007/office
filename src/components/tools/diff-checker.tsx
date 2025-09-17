"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

type DiffLine = {
    line: string;
    type: 'added' | 'removed' | 'common';
};

const DiffChecker = () => {
    const [text1, setText1] = useState('');
    const [text2, setText2] = useState('');
    const [diffResult, setDiffResult] = useState<DiffLine[] | null>(null);

    const handleCompare = () => {
        const lines1 = text1.split('\n');
        const lines2 = text2.split('\n');
        const maxLen = Math.max(lines1.length, lines2.length);
        const result: DiffLine[] = [];

        for (let i = 0; i < maxLen; i++) {
            const line1 = lines1[i];
            const line2 = lines2[i];

            if (line1 !== undefined && line1 === line2) {
                result.push({ line: line1, type: 'common' });
            } else {
                if (line1 !== undefined) {
                    result.push({ line: line1, type: 'removed' });
                }
                if (line2 !== undefined && !lines1.includes(line2)) {
                    result.push({ line: line2, type: 'added' });
                }
            }
        }
        
        // This is a very basic diff, not a true LCS algorithm.
        // A more advanced implementation would require a proper diff library.
        const finalResult: DiffLine[] = [];
        const set2 = new Set(lines2);
        for(const line of lines1) {
            if(set2.has(line)){
                finalResult.push({line, type: 'common'})
            } else {
                finalResult.push({line, type: 'removed'})
            }
        }
        const set1 = new Set(lines1);
        for(const line of lines2) {
            if(!set1.has(line)){
                 finalResult.push({line, type: 'added'})
            }
        }
        // Simple merge for presentation
        const diffMap = new Map();
        lines1.forEach((line, i) => diffMap.set(line, { type: 'removed', index: i }));
        lines2.forEach((line, i) => {
            if (diffMap.has(line)) {
                diffMap.set(line, { type: 'common', index: i });
            } else {
                diffMap.set(line, { type: 'added', index: i });
            }
        });

        const sortedDiff = Array.from(diffMap.entries()).map(([line, data]) => ({ line, ...data })).sort((a,b) => a.index - b.index);


        setDiffResult(sortedDiff);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Diff Checker</CardTitle>
                <CardDescription>Paste two blocks of text to see the differences. This is a basic line-by-line comparison.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="text1">Original Text</Label>
                        <Textarea id="text1" value={text1} onChange={(e) => setText1(e.target.value)} className="h-64 font-mono" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="text2">Changed Text</Label>
                        <Textarea id="text2" value={text2} onChange={(e) => setText2(e.target.value)} className="h-64 font-mono" />
                    </div>
                </div>

                {diffResult && (
                    <div>
                        <h3 className="font-semibold mb-2">Differences:</h3>
                        <pre className="p-4 rounded-md bg-muted/50 overflow-x-auto">
                            <code>
                                {diffResult.map((item, index) => {
                                    const classes = {
                                        added: 'bg-green-500/20 text-green-800 dark:text-green-300',
                                        removed: 'bg-red-500/20 text-red-800 dark:text-red-300',
                                        common: 'text-muted-foreground',
                                    };
                                    const sign = {
                                        added: '+',
                                        removed: '-',
                                        common: ' ',
                                    }
                                    return (
                                        <div key={index} className={`${classes[item.type]}`}>
                                            <span className="w-4 inline-block">{sign[item.type]}</span>
                                            {item.line}
                                        </div>
                                    )
                                })}
                            </code>
                        </pre>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handleCompare}>Compare Texts</Button>
            </CardFooter>
        </Card>
    );
};

export default DiffChecker;
