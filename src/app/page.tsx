import { ToolCard } from "@/components/tool-card";
import { tools } from "@/lib/tools";
import { CircleGauge } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center gap-2">
          <CircleGauge className="h-7 w-7 text-primary" />
          <h2 className="text-xl font-bold tracking-tight">OmniToolbox</h2>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 pb-16 md:pb-24">
        <div className="text-left mb-12">
            <h1 className="text-5xl md:text-6xl font-headline font-bold tracking-tighter mb-4">Your All-in-One Utility Hub</h1>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl">
              A free, open-source suite of online tools.
            </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} {...tool} />
          ))}
        </div>
      </main>
    </div>
  );
}
