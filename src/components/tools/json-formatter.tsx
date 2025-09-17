"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

const JsonFormatter = () => {
    const [jsonInput, setJsonInput] = useState('');
    const [formattedJson, setFormattedJson] = useState('');
    const [error, setError] = useState('');

    const handleFormat = () => {
        try {
            if (jsonInput.trim() === '') {
                setError('Input is empty.');
                setFormattedJson('');
                return;
            }
            const parsed = JSON.parse(jsonInput);
            setFormattedJson(JSON.stringify(parsed, null, 2));
            setError('');
        } catch (e: any) {
            setError(e.message);
            setFormattedJson('');
        }
    };
    
    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            setJsonInput(text);
        } catch (err) {
            console.error('Failed to read clipboard contents: ', err);
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>JSON Formatter &amp; Validator</CardTitle>
                <CardDescription>Paste your JSON string to format and validate it.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="json-input">Your JSON</Label>
                        <Textarea
                            id="json-input"
                            placeholder='{"example": "paste your json here"}'
                            value={jsonInput}
                            onChange={(e) => setJsonInput(e.target.value)}
                            className="h-64 font-mono"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="json-output">Formatted JSON</Label>
                        <Textarea
                            id="json-output"
                            value={formattedJson}
                            readOnly
                            className="h-64 font-mono bg-muted/50"
                        />
                    </div>
                </div>
                {error && (
                    <Alert variant="destructive">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>Invalid JSON</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                 {formattedJson && !error && (
                    <Alert variant="default" className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                        <Terminal className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <AlertTitle className="text-green-800 dark:text-green-300">Valid JSON</AlertTitle>
                        <AlertDescription className="text-green-700 dark:text-green-400">Your JSON has been formatted successfully.</AlertDescription>
                    </Alert>
                )}
            </CardContent>
            <CardFooter className="flex gap-2">
                <Button onClick={handleFormat}>Format / Validate</Button>
                <Button onClick={handlePaste} variant="outline">Paste from Clipboard</Button>
            </CardFooter>
        </Card>
    );
};

export default JsonFormatter;
