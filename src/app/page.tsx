import { ToolCard } from "@/components/tool-card";
import { tools } from "@/lib/tools";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 container mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-16">
            <h1 className="text-5xl md:text-7xl font-headline font-bold tracking-tight mb-4">Your All-in-One Utility Hub</h1>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
              OmniToolbox provides a suite of powerful, easy-to-use online tools to streamline your daily tasks. No installation, completely free.
            </p>
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} {...tool} />
          ))}
        </div>
      </main>
      <footer className="py-6 px-4">
         <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center text-lg font-bold text-foreground">
          N
         </div>
      </footer>
    </div>
  );
}
