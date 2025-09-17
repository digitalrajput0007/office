import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Tool } from '@/lib/tools';

export function ToolCard({ slug, title, description, Icon }: Tool) {
  return (
    <Link href={`/tools/${slug}`} className="group block h-full">
      <Card className="h-full transition-all duration-200 ease-in-out group-hover:border-primary group-hover:shadow-lg group-hover:-translate-y-1">
        <CardHeader>
            <div className="mb-3 bg-primary/10 p-3 rounded-lg w-fit">
                <Icon className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <CardDescription className="mt-1 line-clamp-2">{description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
