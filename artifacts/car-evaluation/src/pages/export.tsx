import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default function Export() {
  // Directly hitting the APIs for export since they return files/blobs and standard fetch handles downloads better.
  const downloadCsv = () => {
    window.location.href = "/api/export/predictions";
  };

  const downloadJson = () => {
    window.location.href = "/api/export/report";
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Export Data</h1>
        <p className="text-muted-foreground mt-2 text-lg">Download reports and prediction history.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Prediction History</CardTitle>
            <CardDescription>Download all live predictions made in this session as a CSV file.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={downloadCsv} className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Full Evaluation Report</CardTitle>
            <CardDescription>Download a comprehensive JSON report containing model metrics and dataset stats.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={downloadJson} variant="outline" className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download JSON Report
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}