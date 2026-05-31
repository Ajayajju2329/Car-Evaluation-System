import { Link, useLocation } from "wouter";
import { 
  Home, 
  Database, 
  BarChart2, 
  BrainCircuit, 
  TestTube, 
  LineChart, 
  Download 
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/dataset", label: "Dataset", icon: Database },
  { href: "/eda", label: "EDA", icon: BarChart2 },
  { href: "/models", label: "Models", icon: BrainCircuit },
  { href: "/predict", label: "Predict", icon: TestTube },
  { href: "/visualize", label: "Visualize", icon: LineChart },
  { href: "/export", label: "Export", icon: Download },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <div className="flex flex-col h-screen w-64 bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-primary" />
          <span>Car Eval</span>
        </h1>
        <p className="text-xs text-sidebar-foreground/60 mt-1">Precision Analytics</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link 
                  href={item.href} 
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-sidebar-primary text-sidebar-primary-foreground" 
                      : "text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/40 text-center">
        v1.0.0
      </div>
    </div>
  );
}
