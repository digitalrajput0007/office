"use client"
import React from 'react';
import Link from 'next/link';
import { notFound, usePathname } from 'next/navigation';
import {
    SidebarProvider,
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarInset,
} from '@/components/ui/sidebar';
import { tools, Tool } from '@/lib/tools';
import { CircleGauge } from 'lucide-react';

export default function ToolLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { slug: string };
}) {
  const pathname = usePathname();
  const resolvedParams = React.use(params as any);
  const tool = tools.find((t) => t.slug === resolvedParams.slug);

  if (!tool) {
    notFound();
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <CircleGauge className="h-7 w-7 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">OmniToolbox</h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {tools.map((tool) => (
                <SidebarMenuItem key={tool.slug}>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname === `/tools/${tool.slug}`}
                    >
                        <Link href={`/tools/${tool.slug}`}>
                            <tool.Icon />
                            <span className="text-sm font-medium">{tool.title}</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
