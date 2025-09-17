import React from 'react';
import { tools } from '@/lib/tools';
import { notFound } from 'next/navigation';

export function generateMetadata({ params }: { params: { slug: string } }) {
  const resolvedParams = React.use(params as any);
  const tool = tools.find((t) => t.slug === resolvedParams.slug);
  if (!tool) {
    return {
      title: 'Tool Not Found | OmniToolbox'
    }
  }
  return {
    title: `${tool.title} | OmniToolbox`,
    description: tool.description,
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const resolvedParams = React.use(params as any);
  const tool = tools.find((t) => t.slug === resolvedParams.slug);

  if (!tool) {
    notFound();
  }

  const ToolComponent = tool.Component;

  return (
    <div className="p-4 sm:p-6 md:p-8 lg:p-12">
      <div className="max-w-4xl">
         <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{tool.title}</h1>
            <p className="mt-2 text-lg text-muted-foreground">{tool.description}</p>
        </div>
        <ToolComponent />
      </div>
    </div>
  );
}
