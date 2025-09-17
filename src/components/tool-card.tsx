import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import type { Tool } from '@/lib/tools';
import { ArrowRight } from 'lucide-react';
import { Button } from './ui/button';

export function ToolCard({ slug, title, description, Icon }: Tool) {
  return (
    <Card className="bg-card hover:border-primary/50 transition-colors duration-200 flex flex-col">
      <CardHeader className="flex-1">
          <div className="mb-4 bg-gray-900/40 p-3 rounded-lg w-fit">
              <Icon className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-xl font-semibold">{title}</CardTitle>
          <CardDescription className="mt-2 text-base text-muted-foreground">{description}</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="link" asChild className="p-0 text-primary h-auto">
          <Link href={`/tools/${slug}`}>
            Use Tool
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
