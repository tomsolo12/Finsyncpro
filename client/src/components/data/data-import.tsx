import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Upload, 
  FileText, 
  Database, 
  Settings, 
  CheckCircle, 
  AlertTriangle,
  Download,
  Trash2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DataImportProps {
  onImportComplete?: (data: any[]) => void;
}

interface ImportMapping {
  sourceColumn: string;
  targetField: string;
  dataType: string;
  required: boolean;
}

export default function DataImport({ onImportComplete }: DataImportProps) {
  const [currentStep, setCurrentStep] = useState<'upload' | 'mapping' | 'validation' | 'import'>('upload');
  const [importedData, setImportedData] = useState<any[]>([]);
  const [mappings, setMappings] = useState<ImportMapping[]>([]);
  const [validationResults, setValidationResults] = useState<any[]>([]);
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        
        // Parse CSV content
        const lines = content.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        
        const data = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
          const row: any = {};
          headers.forEach((header, index) => {
            row[header] = values[index] || '';
          });
          return row;
        });

        setImportedData(data);
        
        // Auto-detect mappings based on common financial fields
        const detectedMappings: ImportMapping[] = headers.map(header => {
          const lowerHeader = header.toLowerCase();
          let targetField = header;
          let dataType = 'text';
          let required = false;

          if (lowerHeader.includes('date')) {
            targetField = 'transaction_date';
            dataType = 'date';
            required = true;
          } else if (lowerHeader.includes('amount') || lowerHeader.includes('value')) {
            targetField = 'amount';
            dataType = 'decimal';
            required = true;
          } else if (lowerHeader.includes('description') || lowerHeader.includes('memo')) {
            targetField = 'description';
            dataType = 'text';
            required = true;
          } else if (lowerHeader.includes('category')) {
            targetField = 'category';
            dataType = 'text';
          } else if (lowerHeader.includes('account')) {
            targetField = 'account_code';
            dataType = 'text';
          }

          return {
            sourceColumn: header,
            targetField,
            dataType,
            required
          };
        });
        
        setMappings(detectedMappings);
        setCurrentStep('mapping');
        
        toast({
          title: "File uploaded successfully",
          description: `Processed ${data.length} records from ${file.name}`,
        });

      } catch (error) {
        toast({
          title: "Upload failed",
          description: "Failed to parse the uploaded file. Please ensure it's a valid CSV format.",
          variant: "destructive",
        });
      }
    };

    reader.readAsText(file);
  };

  const validateData = () => {
    const results = importedData.map((row, index) => {
      const errors: string[] = [];
      
      // Get required mappings
      const requiredMappings = mappings.filter(m => m.required);
      
      for (const mapping of requiredMappings) {
        const value = row[mapping.sourceColumn];
        
        if (!value || value.toString().trim() === '') {
          errors.push(`${mapping.sourceColumn} is required`);
          continue;
        }
        
        // Type-specific validation
        if (mapping.dataType === 'date' && isNaN(Date.parse(value))) {
          errors.push(`${mapping.sourceColumn} has invalid date format`);
        }
        
        if (mapping.dataType === 'decimal' && isNaN(parseFloat(value))) {
          errors.push(`${mapping.sourceColumn} must be a valid number`);
        }
      }
      
      return {
        rowIndex: index + 1,
        data: row,
        errors,
        isValid: errors.length === 0
      };
    });
    
    setValidationResults(results);
    setCurrentStep('validation');
    
    const validCount = results.filter(r => r.isValid).length;
    const errorCount = results.length - validCount;
    
    toast({
      title: "Data validation complete",
      description: `${validCount} valid records, ${errorCount} with errors`,
      variant: errorCount > 0 ? "destructive" : "default"
    });
  };

  const executeImport = () => {
    const validRecords = validationResults.filter(r => r.isValid);
    
    setTimeout(() => {
      setCurrentStep('import');
      
      toast({
        title: "Import completed successfully",
        description: `Imported ${validRecords.length} financial records`,
      });
      
      if (onImportComplete) {
        onImportComplete(validRecords.map(r => r.data));
      }
    }, 1000);
  };

  const updateMapping = (index: number, field: keyof ImportMapping, value: string) => {
    const newMappings = [...mappings];
    newMappings[index] = { ...newMappings[index], [field]: value };
    setMappings(newMappings);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Financial Data Import
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={currentStep} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="upload" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload
              </TabsTrigger>
              <TabsTrigger value="mapping" disabled={currentStep === 'upload'} className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Mapping
              </TabsTrigger>
              <TabsTrigger value="validation" disabled={!['mapping', 'validation', 'import'].includes(currentStep)} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Validation
              </TabsTrigger>
              <TabsTrigger value="import" disabled={currentStep !== 'import'} className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                Import
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Upload Financial Data
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Upload CSV files with transaction data, account balances, or financial reports
                </p>
                <Input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <Label htmlFor="file-upload">
                  <Button asChild>
                    <span>
                      <Upload className="h-4 w-4 mr-2" />
                      Select CSV File
                    </span>
                  </Button>
                </Label>
              </div>
            </TabsContent>

            <TabsContent value="mapping" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Field Mapping</h3>
                <p className="text-sm text-gray-600">
                  Map your file columns to the appropriate database fields
                </p>
                
                <div className="space-y-3">
                  {mappings.map((mapping, index) => (
                    <div key={index} className="grid grid-cols-4 gap-4 items-center p-3 border rounded-lg">
                      <div>
                        <Label className="text-sm font-medium">{mapping.sourceColumn}</Label>
                        <p className="text-xs text-gray-500">Source Column</p>
                      </div>
                      
                      <Select 
                        value={mapping.targetField} 
                        onValueChange={(value) => updateMapping(index, 'targetField', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="transaction_date">Transaction Date</SelectItem>
                          <SelectItem value="description">Description</SelectItem>
                          <SelectItem value="amount">Amount</SelectItem>
                          <SelectItem value="category">Category</SelectItem>
                          <SelectItem value="account_code">Account Code</SelectItem>
                          <SelectItem value="reference">Reference</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Select 
                        value={mapping.dataType} 
                        onValueChange={(value) => updateMapping(index, 'dataType', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="text">Text</SelectItem>
                          <SelectItem value="decimal">Decimal</SelectItem>
                          <SelectItem value="date">Date</SelectItem>
                          <SelectItem value="integer">Integer</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Badge variant={mapping.required ? "destructive" : "secondary"}>
                        {mapping.required ? "Required" : "Optional"}
                      </Badge>
                    </div>
                  ))}
                </div>
                
                <Button onClick={validateData} className="w-full" disabled={mappings.length === 0}>
                  Validate Data
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="validation" className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Data Validation Results</h3>
                  <div className="flex gap-2">
                    <Badge className="bg-green-100 text-green-800">
                      {validationResults.filter(r => r.isValid).length} Valid
                    </Badge>
                    <Badge className="bg-red-100 text-red-800">
                      {validationResults.filter(r => !r.isValid).length} Errors
                    </Badge>
                  </div>
                </div>
                
                <div className="border rounded-lg max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Row</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Preview</TableHead>
                        <TableHead>Errors</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {validationResults.slice(0, 20).map((result) => (
                        <TableRow key={result.rowIndex}>
                          <TableCell>{result.rowIndex}</TableCell>
                          <TableCell>
                            {result.isValid ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                            )}
                          </TableCell>
                          <TableCell className="max-w-[300px]">
                            <div className="text-xs">
                              {Object.entries(result.data).slice(0, 3).map(([key, value]) => (
                                <div key={key} className="truncate">
                                  <span className="font-medium">{key}:</span> {String(value)}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-red-600">
                            {result.errors.join(', ')}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                
                <Button 
                  onClick={executeImport} 
                  className="w-full" 
                  disabled={validationResults.filter(r => r.isValid).length === 0}
                >
                  Import {validationResults.filter(r => r.isValid).length} Valid Records
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="import" className="space-y-4">
              <div className="text-center space-y-4">
                <CheckCircle className="mx-auto h-16 w-16 text-green-600" />
                <h3 className="text-xl font-semibold text-green-700">Import Successful!</h3>
                <p className="text-gray-600">
                  Your financial data has been successfully imported and is ready for processing.
                </p>
                <div className="flex gap-4 justify-center">
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download Report
                  </Button>
                  <Button onClick={() => {
                    setCurrentStep('upload');
                    setImportedData([]);
                    setMappings([]);
                    setValidationResults([]);
                  }}>
                    Import More Data
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}