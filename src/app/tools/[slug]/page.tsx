import { tools } from '@/lib/tools';
import { notFound } from 'next/navigation';

export default function ToolPage({ params }: { params: { slug: string } }) {
  const tool = tools.find((t) => t.slug === params.slug);

  if (!tool) {
    notFound();
  }

  const ToolComponent = tool.Component;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto">
        <ToolComponent />
      </div>
    </div>
  );
}
