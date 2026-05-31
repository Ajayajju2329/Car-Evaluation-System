import { useState } from "react";
import { usePredictCar, useGetModelResults, getGetModelResultsQueryKey, CarInput, CarInputBuying, CarInputMaint, CarInputDoors, CarInputPersons, CarInputLugBoot, CarInputSafety } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BrainCircuit, Calculator, ShieldAlert, Car, Settings, Users, Briefcase } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Predict() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<CarInput>({
    buying: CarInputBuying.vhigh,
    maint: CarInputMaint.vhigh,
    doors: CarInputDoors.NUMBER_2,
    persons: CarInputPersons.NUMBER_2,
    lug_boot: CarInputLugBoot.small,
    safety: CarInputSafety.low,
  });

  const { data: modelsData } = useGetModelResults({
    query: { queryKey: getGetModelResultsQueryKey() }
  });

  const predictMutation = usePredictCar();

  const handlePredict = () => {
    predictMutation.mutate({ data: formData });
  };

  const getBadgeVariant = (val: string) => {
    if (val === 'unacc') return 'destructive';
    if (val === 'acc') return 'default';
    if (val === 'good' || val === 'vgood') return 'secondary';
    return 'outline';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Car Prediction</h1>
        <p className="text-muted-foreground mt-2 text-lg">Input car features to predict acceptability.</p>
      </div>

      {!modelsData?.trained && (
        <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 p-4 rounded-lg flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 mt-0.5" />
          <div>
            <h4 className="font-semibold text-sm">Models not trained yet</h4>
            <p className="text-sm opacity-90 mt-1">
              Machine learning predictions will be unavailable. Only the rule-based expert system will run. Go to the Models tab to train ML models.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Input Features</CardTitle>
            <CardDescription>Select values for the 6 attributes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium flex items-center gap-2">
                <Settings className="w-4 h-4 text-muted-foreground" /> Buying Price
              </label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                value={formData.buying}
                onChange={(e) => setFormData({ ...formData, buying: e.target.value as any })}
              >
                {Object.values(CarInputBuying).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium flex items-center gap-2">
                <Settings className="w-4 h-4 text-muted-foreground" /> Maintenance
              </label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                value={formData.maint}
                onChange={(e) => setFormData({ ...formData, maint: e.target.value as any })}
              >
                {Object.values(CarInputMaint).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium flex items-center gap-2">
                <Car className="w-4 h-4 text-muted-foreground" /> Doors
              </label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                value={formData.doors}
                onChange={(e) => setFormData({ ...formData, doors: e.target.value as any })}
              >
                {Object.values(CarInputDoors).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" /> Persons
              </label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                value={formData.persons}
                onChange={(e) => setFormData({ ...formData, persons: e.target.value as any })}
              >
                {Object.values(CarInputPersons).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-muted-foreground" /> Lug Boot
              </label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                value={formData.lug_boot}
                onChange={(e) => setFormData({ ...formData, lug_boot: e.target.value as any })}
              >
                {Object.values(CarInputLugBoot).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-muted-foreground" /> Safety
              </label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                value={formData.safety}
                onChange={(e) => setFormData({ ...formData, safety: e.target.value as any })}
              >
                {Object.values(CarInputSafety).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div className="pt-4">
              <Button onClick={handlePredict} disabled={predictMutation.isPending} className="w-full">
                {predictMutation.isPending ? "Predicting..." : "Run Evaluation"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          {!predictMutation.data ? (
            <Card className="h-full border-dashed bg-muted/20">
              <CardContent className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                <BrainCircuit className="w-16 h-16 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">Select input features and run evaluation to view results.</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader className="bg-primary/5 border-b border-border">
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-primary" /> Rule-Based System
                    </span>
                    <Badge variant={getBadgeVariant(predictMutation.data.ruleBasedResult)} className="text-base px-4 py-1">
                      {predictMutation.data.ruleBasedResult.toUpperCase()}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <h4 className="text-sm font-semibold mb-3">Reasoning Steps</h4>
                  <div className="space-y-2">
                    {predictMutation.data.ruleDetails.map((rule, idx) => (
                      <div 
                        key={idx} 
                        className={`text-sm p-3 rounded-md border ${rule.matched ? 'bg-primary/5 border-primary/20 text-foreground' : 'bg-muted/50 border-transparent text-muted-foreground line-through opacity-60'}`}
                      >
                        <div className="font-medium">{rule.rule}</div>
                        <div className="text-xs mt-1">{rule.description}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {predictMutation.data.mlResults.length > 0 && (
                <Card>
                  <CardHeader className="bg-secondary/30 border-b border-border">
                    <CardTitle className="flex items-center gap-2">
                      <BrainCircuit className="w-5 h-5 text-secondary-foreground" /> Machine Learning Models
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    {predictMutation.data.mlResults.map(result => (
                      <div key={result.modelName} className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{result.modelName}</span>
                          <Badge variant={getBadgeVariant(result.prediction)}>
                            {result.prediction.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Confidence</span>
                            <span>{(result.confidence * 100).toFixed(1)}%</span>
                          </div>
                          <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full transition-all" 
                              style={{ width: `${result.confidence * 100}%` }} 
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}