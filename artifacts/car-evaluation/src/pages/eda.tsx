import { useGetEdaDistributions, getGetEdaDistributionsQueryKey, useGetEdaCorrelation, getGetEdaCorrelationQueryKey, useGetEdaSummary, getGetEdaSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function Eda() {
  const { data: distData, isLoading: distLoading } = useGetEdaDistributions({
    query: { queryKey: getGetEdaDistributionsQueryKey() }
  });

  const { data: corrData, isLoading: corrLoading } = useGetEdaCorrelation({
    query: { queryKey: getGetEdaCorrelationQueryKey() }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Exploratory Data Analysis</h1>
        <p className="text-muted-foreground mt-2 text-lg">Understand feature distributions and correlations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Class Distribution</CardTitle>
            <CardDescription>Balance of target variable across the dataset.</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            {distLoading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distData?.classDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="label"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {distData?.classDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [`${value} samples`, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Feature Correlation Matrix</CardTitle>
            <CardDescription>Relationship strength between encoded features.</CardDescription>
          </CardHeader>
          <CardContent>
            {corrLoading ? (
              <Skeleton className="w-full h-80" />
            ) : corrData ? (
              <div className="overflow-x-auto">
                <div className="inline-block min-w-full">
                  <div className="grid gap-1">
                    {corrData.matrix.map((row, i) => (
                      <div key={i} className="flex gap-1 h-8">
                        <div className="w-20 text-xs font-medium self-center text-muted-foreground truncate pr-2 text-right">
                          {corrData.features[i]}
                        </div>
                        {row.map((val, j) => {
                          // Interpolate color based on correlation (-1 to 1)
                          // Mapping to blue (positive) and red (negative) opacity
                          const isPositive = val > 0;
                          const intensity = Math.abs(val) * 100;
                          const bg = isPositive 
                            ? `hsl(var(--primary) / ${intensity}%)` 
                            : `hsl(var(--destructive) / ${intensity}%)`;
                            
                          return (
                            <div 
                              key={j} 
                              className="flex-1 flex items-center justify-center text-[10px] rounded"
                              style={{ 
                                backgroundColor: bg, 
                                color: intensity > 50 ? 'white' : 'inherit'
                              }}
                              title={`${corrData.features[i]} vs ${corrData.features[j]}: ${val.toFixed(3)}`}
                            >
                              {val.toFixed(2)}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                    <div className="flex gap-1 mt-1">
                      <div className="w-20"></div>
                      {corrData.features.map((feature, i) => (
                        <div key={i} className="flex-1 text-[10px] text-center text-muted-foreground font-medium truncate -rotate-45 origin-top-left mt-2">
                          {feature}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {distData?.featureDistributions.map((feat) => (
          <Card key={feat.feature}>
            <CardHeader>
              <CardTitle className="capitalize">{feat.feature} Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feat.distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}