"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const firstNames = ["Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah", "Ian", "Julia"];
const lastNames = ["Smith", "Jones", "Williams", "Brown", "Davis", "Miller", "Wilson", "Moore", "Taylor", "Anderson"];
const domains = ["example.com", "mail.net", "inbox.org", "test.io"];

const RandomDataGenerator = () => {
    const [dataType, setDataType] = useState('names');
    const [count, setCount] = useState(10);
    const [result, setResult] = useState('');
    const { toast } = useToast();

    const generateData = () => {
        let data = [];
        for (let i = 0; i < count; i++) {
            switch (dataType) {
                case 'names':
                    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
                    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
                    data.push(`${firstName} ${lastName}`);
                    break;
                case 'emails':
                    const name = firstNames[Math.floor(Math.random() * firstNames.length)].toLowerCase();
                    const domain = domains[Math.floor(Math.random() * domains.length)];
                    data.push(`${name}.${Math.floor(Math.random() * 99)}@${domain}`);
                    break;
                case 'numbers':
                    data.push(Math.floor(Math.random() * 100000));
                    break;
            }
        }
        setResult(data.join('\n'));
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(result).then(() => {
            toast({ title: "Copied to clipboard!" });
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Random Data Generator</CardTitle>
                <CardDescription>Generate random data for your development and testing needs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="data-type">Data Type</Label>
                        <Select value={dataType} onValueChange={setDataType}>
                            <SelectTrigger id="data-type">
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="names">Names</SelectItem>
                                <SelectItem value="emails">Emails</SelectItem>
                                <SelectItem value="numbers">Numbers</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="count">Count</Label>
                        <Input
                            id="count"
                            type="number"
                            value={count}
                            onChange={(e) => setCount(Math.max(1, parseInt(e.target.value, 10)))}
                            min="1"
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="result">Generated Data</Label>
                    <Textarea id="result" value={result} readOnly className="h-48 font-mono bg-muted/50" />
                </div>
            </CardContent>
            <CardFooter className="flex gap-2">
                <Button onClick={generateData}>Generate</Button>
                {result && <Button onClick={handleCopy} variant="outline">Copy to Clipboard</Button>}
            </CardFooter>
        </Card>
    );
};

export default RandomDataGenerator;
