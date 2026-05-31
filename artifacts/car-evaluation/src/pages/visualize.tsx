import { useGetModelResults, getGetModelResultsQueryKey, useGetFeatureImportance, getGetFeatureImportanceQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { BrainCircuit } from "lucide-react";

export default function Visualize() {
  const { data: results, isLoading: resultsLoading } = useGetModelResults({
    query: { queryKey: getGetModelResultsQueryKey() }
  });

  const { data: featureData, isLoading: featureLoading } = useGetFeatureImportance({
    query: { queryKey: getGetFeatureImportanceQueryKey() }
  });

  const modelsTrained = results?.trained && results.models?.length > 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Visualizations</h1>
        <p className="text-muted-foreground mt-2 text-lg">Compare models and understand feature impacts.</p>
      </div>

      {!modelsTrained && !resultsLoading ? (
        <Card className="bg-muted/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-48 text-center">
            <BrainCircuit className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold">No Models Trained</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-md">
              Train models in the Models tab first to see comparison visualizations and feature importance.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Feature Importance</CardTitle>
              <CardDescription>Relative importance of features based on the Random Forest model.</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px]">
              {featureLoading ? (
                <Skeleton className="w-full h-full" />
              ) : featureData?.available ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={featureData.importance} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                    <XAxis type="number" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis dataKey="feature" type="category" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} />
                    <Bar dataKey="importance" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  Feature importance data unavailable.
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Model Metrics Comparison</CardTitle>
              <CardDescription>Accuracy, Precision, Recall, and F1 per model.</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              {resultsLoading ? (
                <Skeleton className="w-full h-full" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={
                    // Transform metrics into Radar format: { metric: 'Accuracy', 'Decision Tree': 0.9, 'Random Forest': 0.95, etc. }
                    ['accuracy', 'precision', 'recall', 'f1Score'].map((metric) => {
                      const row: any = { metric: metric.charAt(0).toUpperCase() + metric.slice(1) };
                      results?.models.forEach((m) => {
                        row[m.modelName] = (m as any)[metric];
                      });
                      return row;
                    })
                  }>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="metric" fontSize={12} />
                    <PolarRadiusAxis angle={30} domain={[0, 1]} tick={false} axisLine={false} />
                    {results?.models.map((m, i) => (
                      <Radar 
                        key={m.modelName} 
                        name={m.modelName} 
                        dataKey={m.modelName} 
                        stroke={`hsl(var(--chart-${(i % 5) + 1}))`} 
                        fill={`hsl(var(--chart-${(i % 5) + 1}))`} 
                        fillOpacity={0.3} 
                      />
                    ))}
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Training Time Comparison</CardTitle>
              <CardDescription>Time taken to train each model in milliseconds.</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              {resultsLoading ? (
                <Skeleton className="w-full h-full" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={results?.models} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="modelName" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} />
                    <Bar dataKey="trainTimeMs" name="Time (ms)" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}