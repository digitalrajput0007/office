import { Cpu } from "lucide-react";
import Link from "next/link";

export function Header() {
  return (
    <header className="bg-card border-b">
      <div className="container mx-auto px-4 py-4">
        <Link href="/" className="flex items-center gap-3 w-fit">
          <Cpu className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            OmniTools
          </h1>
        </Link>
      </div>
    </header>
  );
}
