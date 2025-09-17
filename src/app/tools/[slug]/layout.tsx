import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { tools } from '@/lib/tools';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  return tools.map((tool) => ({
    slug: tool.slug,
  }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const tool = tools.find((t) => t.slug === params.slug);
  if (!tool) {
    return {
      title: 'Tool Not Found | OmniTools'
    }
  }
  return {
    title: `${tool.title} | OmniTools`,
    description: tool.description,
  };
}

export default function ToolLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { slug: string };
}) {
  const tool = tools.find((t) => t.slug === params.slug);

  if (!tool) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Tools
            </Link>
          </Button>
          <div className="flex items-center gap-3 text-right">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground truncate">
              {tool.title}
            </h1>
            {tool.Icon && <tool.Icon className="h-6 w-6 text-primary hidden sm:inline-block" />}
          </div>
        </div>
      </header>
      <main className="flex-1 w-full">
        {children}
      </main>
    </div>
  );
}
