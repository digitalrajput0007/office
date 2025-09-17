"use client";

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight } from 'lucide-react';

type Unit = {
    label: string;
    value: string;
    factor: number;
    offset?: number;
};

type Category = {
    label: string;
    value: string;
    units: Unit[];
};

const conversions: Category[] = [
    {
        label: "Length",
        value: "length",
        units: [
            { label: "Meters", value: "m", factor: 1 },
            { label: "Kilometers", value: "km", factor: 1000 },
            { label: "Centimeters", value: "cm", factor: 0.01 },
            { label: "Millimeters", value: "mm", factor: 0.001 },
            { label: "Miles", value: "mi", factor: 1609.34 },
            { label: "Yards", value: "yd", factor: 0.9144 },
            { label: "Feet", value: "ft", factor: 0.3048 },
            { label: "Inches", value: "in", factor: 0.0254 },
        ],
    },
    {
        label: "Weight",
        value: "weight",
        units: [
            { label: "Kilograms", value: "kg", factor: 1 },
            { label: "Grams", value: "g", factor: 0.001 },
            { label: "Milligrams", value: "mg", factor: 1e-6 },
            { label: "Pounds", value: "lb", factor: 0.453592 },
            { label: "Ounces", value: "oz", factor: 0.0283495 },
        ],
    },
    {
        label: "Temperature",
        value: "temperature",
        units: [
            { label: "Celsius", value: "c", factor: 1, offset: 0 },
            { label: "Fahrenheit", value: "f", factor: 5 / 9, offset: -32 },
            { label: "Kelvin", value: "k", factor: 1, offset: -273.15 },
        ],
    },
];

const UnitConverter = () => {
    const [category, setCategory] = useState(conversions[0].value);
    const [fromUnit, setFromUnit] = useState(conversions[0].units[0].value);
    const [toUnit, setToUnit] = useState(conversions[0].units[1].value);
    const [inputValue, setInputValue] = useState('1');

    const currentCategory = conversions.find(c => c.value === category)!;

    const handleCategoryChange = (value: string) => {
        setCategory(value);
        const newCategory = conversions.find(c => c.value === value)!;
        setFromUnit(newCategory.units[0].value);
        setToUnit(newCategory.units[1].value);
    };

    const outputValue = useMemo(() => {
        const from = currentCategory.units.find(u => u.value === fromUnit)!;
        const to = currentCategory.units.find(u => u.value === toUnit)!;
        const input = parseFloat(inputValue);

        if (isNaN(input)) return '';

        let baseValue: number;
        if (category === 'temperature') {
            baseValue = (input + (from.offset || 0)) * from.factor;
        } else {
            baseValue = input * from.factor;
        }
        
        let result: number;
        if (category === 'temperature') {
            result = (baseValue / to.factor) - (to.offset || 0);
        } else {
            result = baseValue / to.factor;
        }

        return result.toLocaleString(undefined, { maximumFractionDigits: 5 });

    }, [inputValue, fromUnit, toUnit, category, currentCategory]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Unit Converter</CardTitle>
                <CardDescription>Quickly convert between different units of measurement.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <div className="space-y-1.5">
                        <Label htmlFor="category">Category</Label>
                        <Select value={category} onValueChange={handleCategoryChange}>
                            <SelectTrigger id="category">
                                <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                            <SelectContent>
                                {conversions.map(c => (
                                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div className="space-y-1.5">
                        <Label htmlFor="fromValue">From</Label>
                        <Input
                            id="fromValue"
                            type="number"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                        />
                        <Select value={fromUnit} onValueChange={setFromUnit}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a unit" />
                            </SelectTrigger>
                            <SelectContent>
                                {currentCategory.units.map(u => (
                                    <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="toValue">To</Label>
                        <Input
                            id="toValue"
                            type="text"
                            value={outputValue}
                            readOnly
                            className="font-bold text-lg h-10"
                        />
                         <Select value={toUnit} onValueChange={setToUnit}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a unit" />
                            </SelectTrigger>
                            <SelectContent>
                                {currentCategory.units.map(u => (
                                    <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

            </CardContent>
        </Card>
    );
};

export default UnitConverter;
