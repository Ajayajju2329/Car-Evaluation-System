import { useState } from "react";
import { useGetDataset, getGetDatasetQueryKey, useGetDatasetInfo, getGetDatasetInfoQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, FileDigit, Columns, Info } from "lucide-react";

export default function Dataset() {
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data: dataset, isLoading: isDatasetLoading } = useGetDataset(
    { page, pageSize },
    { query: { queryKey: getGetDatasetQueryKey({ page, pageSize }) } }
  );

  const { data: info, isLoading: isInfoLoading } = useGetDatasetInfo({
    query: { queryKey: getGetDatasetInfoQueryKey() }
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dataset Management</h1>
          <p className="text-muted-foreground mt-2 text-lg">Explore the car evaluation dataset.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-lg">Car Records</CardTitle>
            </CardHeader>
            <CardContent>
              {isDatasetLoading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Buying</TableHead>
                        <TableHead>Maint.</TableHead>
                        <TableHead>Doors</TableHead>
                        <TableHead>Persons</TableHead>
                        <TableHead>Lug Boot</TableHead>
                        <TableHead>Safety</TableHead>
                        <TableHead className="text-right">Class</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dataset?.rows.map((row, i) => (
                        <TableRow key={i}>
                          <TableCell>{row.buying}</TableCell>
                          <TableCell>{row.maint}</TableCell>
                          <TableCell>{row.doors}</TableCell>
                          <TableCell>{row.persons}</TableCell>
                          <TableCell>{row.lug_boot}</TableCell>
                          <TableCell>{row.safety}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant={row.class === "unacc" ? "destructive" : "default"}>
                              {row.class}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                      {!dataset?.rows.length && (
                        <TableRow>
                          <TableCell colSpan={7} className="h-24 text-center">
                            No records found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}

              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {dataset ? (page - 1) * pageSize + 1 : 0} to {dataset ? Math.min(page * pageSize, dataset.total) : 0} of {dataset?.total ?? 0}
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1 || isDatasetLoading}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" /> Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={!dataset || page * pageSize >= dataset.total || isDatasetLoading}
                  >
                    Next <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                Metadata
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isInfoLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ) : info ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-muted/50 p-3 rounded-lg border border-border">
                    <div className="flex items-center gap-2">
                      <FileDigit className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Total Rows</span>
                    </div>
                    <span className="font-bold">{info.totalRows}</span>
                  </div>
                  <div className="flex items-center justify-between bg-muted/50 p-3 rounded-lg border border-border">
                    <div className="flex items-center gap-2">
                      <Columns className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Columns</span>
                    </div>
                    <span className="font-bold">{info.totalColumns}</span>
                  </div>
                  
                  <div className="pt-2">
                    <h4 className="text-sm font-semibold mb-2">Column Details</h4>
                    <div className="space-y-3">
                      {info.columns.map((col) => (
                        <div key={col.name} className="text-sm border-l-2 border-primary pl-3">
                          <div className="font-medium text-foreground">{col.name}</div>
                          <div className="text-xs text-muted-foreground">Type: {col.type}</div>
                          <div className="text-xs text-muted-foreground">Unique values: {col.uniqueValues}</div>
                          {col.missingValues > 0 && (
                            <div className="text-xs text-destructive">Missing: {col.missingValues}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">Failed to load metadata.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}