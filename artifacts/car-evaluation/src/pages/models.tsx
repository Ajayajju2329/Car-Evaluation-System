import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { BrainCircuit } from "lucide-react";
import { useGetModelResults, getGetModelResultsQueryKey, useTrainModels } from "@workspace/api-client-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Models() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [testSplit, setTestSplit] = useState("0.2");
  const [kNeighbors, setKNeighbors] = useState("5");

  const { data: results, isLoading } = useGetModelResults({
    query: { queryKey: getGetModelResultsQueryKey() }
  });

  const trainMutation = useTrainModels({
    mutation: {
      onSuccess: () => {
        toast({ title: "Training Complete", description: "Models trained successfully." });
        queryClient.invalidateQueries({ queryKey: getGetModelResultsQueryKey() });
      },
      onError: () => {
        toast({ title: "Training Failed", description: "An error occurred during training.", variant: "destructive" });
      }
    }
  });

  const handleTrain = () => {
    trainMutation.mutate({ data: { testSplit: parseFloat(testSplit), kNeighbors: parseInt(kNeighbors) } });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Models & Evaluation</h1>
        <p className="text-muted-foreground mt-2 text-lg">Train ML models and review their performance metrics.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Train Models</CardTitle>
          <CardDescription>Configure and trigger training for Decision Tree, Random Forest, and KNN.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="space-y-2 flex-1 max-w-[200px]">
              <label className="text-sm font-medium">Test Split Ratio</label>
              <select 
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={testSplit}
                onChange={(e) => setTestSplit(e.target.value)}
              >
                <option value="0.1">0.1 (10%)</option>
                <option value="0.2">0.2 (20%)</option>
                <option value="0.3">0.3 (30%)</option>
              </select>
            </div>
            <div className="space-y-2 flex-1 max-w-[200px]">
              <label className="text-sm font-medium">K-Neighbors</label>
              <select 
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={kNeighbors}
                onChange={(e) => setKNeighbors(e.target.value)}
              >
                <option value="3">3</option>
                <option value="5">5</option>
                <option value="7">7</option>
                <option value="9">9</option>
              </select>
            </div>
            <Button onClick={handleTrain} disabled={trainMutation.isPending}>
              <BrainCircuit className="w-4 h-4 mr-2" />
              {trainMutation.isPending ? "Training..." : "Train All Models"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : results?.trained && results.models ? (
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Performance Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Model</TableHead>
                      <TableHead className="text-right">Accuracy</TableHead>
                      <TableHead className="text-right">Precision</TableHead>
                      <TableHead className="text-right">Recall</TableHead>
                      <TableHead className="text-right">F1 Score</TableHead>
                      <TableHead className="text-right">Time (ms)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.models.map((model) => (
                      <TableRow key={model.modelName} className={model.modelName === results.bestModel ? "bg-primary/5 font-medium" : ""}>
                        <TableCell>
                          {model.modelName}
                          {model.modelName === results.bestModel && (
                            <span className="ml-2 text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Best</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">{(model.accuracy * 100).toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{(model.precision * 100).toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{(model.recall * 100).toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{(model.f1Score * 100).toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{Math.round(model.trainTimeMs)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.models.map((model) => (
              <Card key={model.modelName}>
                <CardHeader>
                  <CardTitle className="text-lg">{model.modelName} Matrix</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <div className="grid gap-1 min-w-[240px]">
                      {model.confusionMatrix.map((row, i) => (
                        <div key={i} className="flex gap-1">
                          <div className="w-16 text-xs font-medium self-center text-muted-foreground truncate" title={row.actual}>{row.actual}</div>
                          {Object.entries(row.predicted).map(([predClass, val]) => {
                            const intensity = Math.min(100, (val / results.models[0].testingSamples) * 500); // normalized approx
                            return (
                              <div 
                                key={predClass} 
                                className="flex-1 aspect-square flex items-center justify-center text-xs rounded"
                                style={{ backgroundColor: `hsl(var(--primary) / ${intensity}%)`, color: intensity > 50 ? 'white' : 'inherit' }}
                                title={`Actual: ${row.actual}, Predicted: ${predClass}`}
                              >
                                {val}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                      <div className="flex gap-1 mt-2">
                        <div className="w-16"></div>
                        {Object.keys(model.confusionMatrix[0]?.predicted || {}).map((predClass) => (
                          <div key={predClass} className="flex-1 text-xs text-center text-muted-foreground font-medium truncate" title={predClass}>
                            {predClass}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Card className="bg-muted/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-48 text-center">
            <BrainCircuit className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold">No Models Trained</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-md">
              Configure parameters above and click "Train All Models" to begin evaluation.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}