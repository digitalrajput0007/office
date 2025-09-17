"use client";

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

type TableData = Record<string, any>[];

const JsonToTable = () => {
    const [jsonInput, setJsonInput] = useState('');
    const [error, setError] = useState('');

    const { headers, rows } = useMemo(() => {
        try {
            if (!jsonInput.trim()) {
                setError('');
                return { headers: [], rows: [] };
            }
            const data: TableData = JSON.parse(jsonInput);
            if (!Array.isArray(data) || data.length === 0 || typeof data[0] !== 'object' || data[0] === null) {
                setError('Invalid JSON format. Please provide an array of objects.');
                return { headers: [], rows: [] };
            }
            
            const headers = Object.keys(data[0]);
            setError('');
            return { headers, rows: data };

        } catch (e: any) {
            setError(e.message);
            return { headers: [], rows: [] };
        }
    }, [jsonInput]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>JSON to Table Viewer</CardTitle>
                <CardDescription>Paste a JSON array of objects to view it as a structured table.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="json-table-input">JSON Array</Label>
                    <Textarea
                        id="json-table-input"
                        placeholder='[{"id": 1, "name": "Alice"}, {"id": 2, "name": "Bob"}]'
                        value={jsonInput}
                        onChange={(e) => setJsonInput(e.target.value)}
                        className="h-48 font-mono"
                    />
                </div>
                 {error && (
                    <Alert variant="destructive">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>Invalid JSON</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                {rows.length > 0 && (
                    <div>
                        <h3 className="font-semibold mb-2">Resulting Table:</h3>
                        <ScrollArea className="h-72 w-full rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        {headers.map(header => <TableHead key={header}>{header}</TableHead>)}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {rows.map((row, index) => (
                                        <TableRow key={index}>
                                            {headers.map(header => (
                                                <TableCell key={`${index}-${header}`}>
                                                    {typeof row[header] === 'object' ? JSON.stringify(row[header]) : String(row[header])}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default JsonToTable;
