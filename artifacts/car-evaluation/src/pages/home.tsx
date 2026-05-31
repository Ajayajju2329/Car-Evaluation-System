import { useGetEdaSummary, getGetEdaSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Database, LayoutGrid, Tag, TestTube } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: summary, isLoading } = useGetEdaSummary({
    query: { queryKey: getGetEdaSummaryQueryKey() }
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Car Evaluation Quality Analytics Workbench
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Samples</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-3xl font-bold">{summary?.totalSamples.toLocaleString() ?? 0}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Car evaluation records</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Features</CardTitle>
            <LayoutGrid className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-3xl font-bold">{summary?.features.length ?? 0}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Input variables</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Target Classes</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-3xl font-bold">{Object.keys(summary?.classBalance ?? {}).length}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Classification categories</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Project Overview</CardTitle>
            <CardDescription>
              Analyze car acceptability based on safety, price, and technical specifications.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-foreground/80 leading-relaxed">
              This workbench provides tools to explore, model, and predict car evaluation metrics. 
              The dataset contains evaluations based on underlying concept structures including price, 
              maintenance, and technical characteristics like doors and safety.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="bg-secondary/50 p-4 rounded-lg border border-secondary-border">
                <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <Database className="w-4 h-4 text-primary" /> Data Exploration
                </h3>
                <p className="text-xs text-muted-foreground">View dataset records, missing values, and column distributions.</p>
              </div>
              <div className="bg-secondary/50 p-4 rounded-lg border border-secondary-border">
                <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-primary" /> ML Modeling
                </h3>
                <p className="text-xs text-muted-foreground">Train Random Forest, Decision Tree, and KNN models.</p>
              </div>
              <div className="bg-secondary/50 p-4 rounded-lg border border-secondary-border">
                <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <TestTube className="w-4 h-4 text-primary" /> Live Prediction
                </h3>
                <p className="text-xs text-muted-foreground">Input features to get real-time evaluations from your models.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
