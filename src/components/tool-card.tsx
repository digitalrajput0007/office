import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import type { Tool } from '@/lib/tools';
import { ArrowRight } from 'lucide-react';
import { Button } from './ui/button';

export function ToolCard({ slug, title, description, Icon }: Tool) {
  return (
    <Card className="bg-card hover:border-primary/50 transition-colors duration-200 flex flex-col group">
      <CardHeader className="flex-1">
          <div className="mb-4">
              <Icon className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <CardDescription className="mt-1 text-sm text-muted-foreground line-clamp-2">{description}</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="ghost" asChild className="p-0 text-muted-foreground h-auto group-hover:text-primary group-hover:underline transition-colors">
          <Link href={`/tools/${slug}`}>
            Use Tool
            <ArrowRight className="ml-1 h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
