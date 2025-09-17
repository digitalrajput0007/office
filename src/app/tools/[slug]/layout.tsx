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
    SidebarFooter,
} from '@/components/ui/sidebar';
import { tools, Tool } from '@/lib/tools';
import { CircleGauge, Settings } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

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
            <Avatar className="h-8 w-8 bg-sidebar-accent">
                <AvatarFallback className="bg-transparent text-lg">O</AvatarFallback>
            </Avatar>
            <h2 className="text-lg font-semibold tracking-tight">OmniToolbox</h2>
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
        <SidebarFooter>
            <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                    <AvatarFallback>N</AvatarFallback>
                </Avatar>
                 <div className="flex flex-col">
                    <span className="text-sm font-medium">Nancy</span>
                    <span className="text-xs text-muted-foreground">nancy@example.com</span>
                </div>
            </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
