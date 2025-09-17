import {
  Crop,
  Database,
  Diff,
  FileJson2,
  FileImage,
  Layers,
  Merge,
  Minimize,
  QrCode,
  Replace,
  Scale,
  Split,
  Table2,
  Dices,
  type LucideIcon,
} from 'lucide-react';
import ImageCompressor from '@/components/tools/image-compressor';
import ImageToPdf from '@/components/tools/image-to-pdf';
import PdfMerger from '@/components/tools/pdf-merger';
import PdfSplitter from '@/components/tools/pdf-splitter';
import QrCodeGenerator from '@/components/tools/qr-code-generator';
import UnitConverter from '@/components/tools/unit-converter';
import ImageFormatConverter from '@/components/tools/image-format-converter';
import ImageResizer from '@/components/tools/image-resizer';
import BackgroundRemover from '@/components/tools/background-remover';
import JsonFormatter from '@/components/tools/json-formatter';
import DiffChecker from '@/components/tools/diff-checker';
import JsonToTable from '@/components/tools/json-to-table';
import RandomDataGenerator from '@/components/tools/random-data-generator';
import RandomPicker from '@/components/tools/random-picker';

export type Tool = {
  slug: string;
  title: string;
  description: string;
  Icon: LucideIcon;
  Component: () => JSX.Element;
};

export const tools: Tool[] = [
  {
    slug: 'image-compressor',
    title: 'Image Compressor',
    description: 'Compress images with options for varying levels of compression.',
    Icon: Minimize,
    Component: ImageCompressor,
  },
  {
    slug: 'image-to-pdf-converter',
    title: 'Image to PDF Converter',
    description: 'Convert JPG, PNG, and other images to PDF documents.',
    Icon: FileImage,
    Component: ImageToPdf,
  },
  {
    slug: 'pdf-merger',
    title: 'PDF Merger',
    description: 'Merge multiple PDF documents into a single PDF file.',
    Icon: Merge,
    Component: PdfMerger,
  },
  {
    slug: 'pdf-splitter',
    title: 'PDF Splitter',
    description: 'Split a PDF document into multiple individual PDF files.',
    Icon: Split,
    Component: PdfSplitter,
  },
  {
    slug: 'qr-code-generator',
    title: 'QR Code Generator',
    description: 'Generate QR codes from text or URLs for easy sharing.',
    Icon: QrCode,
    Component: QrCodeGenerator,
  },
  {
    slug: 'unit-converter',
    title: 'Unit Converter',
    description: 'Convert between various units like length, weight, and temperature.',
    Icon: Scale,
    Component: UnitConverter,
  },
  {
    slug: 'image-format-converter',
    title: 'Image Format Converter',
    description: 'Convert images between formats (e.g., PNG, JPG, WebP).',
    Icon: Replace,
    Component: ImageFormatConverter,
  },
  {
    slug: 'image-resizer',
    title: 'Image Resizer / Cropper',
    description: 'Resize and crop your images online to the exact dimensions you need.',
    Icon: Crop,
    Component: ImageResizer,
  },
  {
    slug: 'background-remover',
    title: 'Background Remover',
    description: 'Remove the background from an image with a single click.',
    Icon: Layers,
    Component: BackgroundRemover,
  },
  {
    slug: 'json-formatter',
    title: 'JSON Formatter',
    description: 'Format, validate, and beautify your JSON data.',
    Icon: FileJson2,
    Component: JsonFormatter,
  },
  {
    slug: 'diff-checker',
    title: 'Diff Checker',
    description: 'Compare two text or code files to find the differences.',
    Icon: Diff,
    Component: DiffChecker,
  },
  {
    slug: 'json-to-table',
    title: 'JSON to Table Viewer',
    description: 'Convert JSON data into an HTML table for easy viewing.',
    Icon: Table2,
    Component: JsonToTable,
  },
  {
    slug: 'random-data-generator',
    title: 'Random Data Generator',
    description: 'Generate random names, emails, and numbers for testing.',
    Icon: Database,
    Component: RandomDataGenerator,
  },
  {
    slug: 'random-picker',
    title: 'Random Picker',
    description: 'Pick a random name or item from a list you provide.',
    Icon: Dices,
    Component: RandomPicker,
  },
];
