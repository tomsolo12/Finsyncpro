import { useState, useRef, useEffect } from 'react';
import { Editor, OnMount } from '@monaco-editor/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Play, 
  Save, 
  Share2, 
  Download, 
  Code, 
  Database,
  AlertCircle,
  CheckCircle,
  Clock,
  RefreshCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { QueryParameter } from '@shared/schema';

interface SqlEditorProps {
  initialQuery?: string;
  initialParams?: QueryParameter[];
  queryId?: number;
  onQueryResult?: (result: any) => void;
  readOnly?: boolean;
}

interface QueryExecutionResult {
  runId: number;
  rows: any[];
  rowCount: number;
  executionTime: number;
  queryId?: number;
}

export default function SqlEditor({ 
  initialQuery = '', 
  initialParams = [],
  queryId,
  onQueryResult,
  readOnly = false 
}: SqlEditorProps) {
  const [query, setQuery] = useState(initialQuery);
  const [queryName, setQueryName] = useState('');
  const [queryDescription, setQueryDescription] = useState('');
  const [parameters, setParameters] = useState<QueryParameter[]>(initialParams);
  const [paramValues, setParamValues] = useState<Record<string, any>>({});
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [activeTab, setActiveTab] = useState('editor');
  
  const editorRef = useRef<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Monaco editor setup
  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Configure SQL language
    monaco.languages.registerCompletionItemProvider('sql', {
      provideCompletionItems: (model, position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn
        };

        // SQL keywords and functions
        const suggestions = [
          {
            label: 'SELECT',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'SELECT',
            range: range
          },
          {
            label: 'FROM',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'FROM',
            range: range
          },
          {
            label: 'WHERE',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'WHERE',
            range: range
          },
          {
            label: 'GROUP BY',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'GROUP BY',
            range: range
          },
          {
            label: 'ORDER BY',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'ORDER BY',
            range: range
          },
          {
            label: 'HAVING',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'HAVING',
            range: range
          },
          {
            label: 'LIMIT',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'LIMIT',
            range: range
          },
          // Common table suggestions (would be populated from database schema in production)
          {
            label: 'users',
            kind: monaco.languages.CompletionItemKind.Module,
            insertText: 'users',
            range: range,
            detail: 'User accounts table'
          },
          {
            label: 'workflows',
            kind: monaco.languages.CompletionItemKind.Module,
            insertText: 'workflows',
            range: range,
            detail: 'Workflow definitions table'
          },
          {
            label: 'audit_logs',
            kind: monaco.languages.CompletionItemKind.Module,
            insertText: 'audit_logs',
            range: range,
            detail: 'System audit trail'
          },
          {
            label: 'report_queries',
            kind: monaco.languages.CompletionItemKind.Module,
            insertText: 'report_queries',
            range: range,
            detail: 'Saved report queries'
          },
          {
            label: 'report_runs',
            kind: monaco.languages.CompletionItemKind.Module,
            insertText: 'report_runs',
            range: range,
            detail: 'Query execution history'
          }
        ];

        return { suggestions };
      }
    });

    // Add keyboard shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      executeQuery();
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      saveQuery();
    });

    // Live validation
    editor.onDidChangeModelContent(() => {
      const currentValue = editor.getValue();
      setQuery(currentValue);
      validateQuery(currentValue);
    });
  };

  // Validate SQL query
  const validateQuery = async (sql: string) => {
    if (!sql.trim()) {
      setValidationErrors([]);
      return;
    }

    setIsValidating(true);
    const errors: string[] = [];
    
    try {
      const trimmedSql = sql.trim().toLowerCase();
      
      // Client-side validation
      if (!trimmedSql.startsWith('select')) {
        errors.push('Only SELECT queries are allowed');
      }
      
      const blockedKeywords = [
        'drop', 'delete', 'update', 'insert', 'create', 'alter', 
        'exec', 'execute', 'sp_', 'xp_', 'union', 'into'
      ];
      
      for (const keyword of blockedKeywords) {
        if (trimmedSql.includes(keyword)) {
          errors.push(`Forbidden keyword: ${keyword}`);
        }
      }
      
      // Extract parameters from query
      const paramMatches = sql.match(/:\w+/g) || [];
      const extractedParams = paramMatches.map(match => ({
        name: match.substring(1),
        type: 'string' as const,
        required: true,
        description: `Parameter ${match}`
      }));
      
      setParameters(extractedParams);
      
    } catch (error) {
      errors.push('Query syntax error');
    }
    
    setValidationErrors(errors);
    setIsValidating(false);
  };

  // Execute query mutation
  const executeMutation = useMutation({
    mutationFn: async (data: { sql: string; params: any[] }) => {
      return apiRequest<QueryExecutionResult>('/api/reporting/execute', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      });
    },
    onSuccess: (result) => {
      toast({
        title: "Query executed successfully",
        description: `${result.rowCount} rows returned in ${result.executionTime}ms`,
      });
      onQueryResult?.(result);
      queryClient.invalidateQueries({ queryKey: ['/api/reporting/queries'] });
    },
    onError: (error: any) => {
      toast({
        title: "Query execution failed",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    }
  });

  // Save query mutation
  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = queryId 
        ? `/api/reporting/queries/${queryId}`
        : '/api/reporting/queries';
      const method = queryId ? 'PATCH' : 'POST';
      
      return apiRequest(url, {
        method,
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      });
    },
    onSuccess: () => {
      toast({
        title: "Query saved successfully",
        description: "Your query has been saved and can be reused later.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reporting/queries'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to save query",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    }
  });

  const executeQuery = () => {
    if (validationErrors.length > 0) {
      toast({
        title: "Cannot execute query",
        description: "Please fix validation errors first",
        variant: "destructive",
      });
      return;
    }

    const params = parameters.map(param => paramValues[param.name] || null);
    executeMutation.mutate({ sql: query, params });
  };

  const saveQuery = () => {
    if (!queryName.trim()) {
      toast({
        title: "Query name required",
        description: "Please provide a name for your query",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate({
      name: queryName,
      description: queryDescription,
      sql: query,
      paramsSchemaJson: parameters,
      visibility: 'private',
      rolesAllowed: ['analyst']
    });
  };

  const handleParameterChange = (paramName: string, value: any) => {
    setParamValues(prev => ({
      ...prev,
      [paramName]: value
    }));
  };

  const exportQuery = () => {
    if (validationErrors.length > 0) {
      toast({
        title: "Cannot export query",
        description: "Please fix validation errors first",
        variant: "destructive",
      });
      return;
    }

    // Create export request
    fetch('/api/reporting/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        sql: query, 
        params: parameters.map(param => paramValues[param.name] || null),
        format: 'csv'
      })
    })
    .then(response => response.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `query-export-${Date.now()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    })
    .catch(error => {
      toast({
        title: "Export failed",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    });
  };

  useEffect(() => {
    if (initialQuery) {
      validateQuery(initialQuery);
    }
  }, [initialQuery]);

  return (
    <div className="space-y-4" data-testid="sql-editor">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              SQL Query Editor
            </CardTitle>
            <div className="flex items-center space-x-2">
              {validationErrors.length === 0 && query.trim() && (
                <Badge variant="outline" className="text-green-600 border-green-600">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Valid
                </Badge>
              )}
              {validationErrors.length > 0 && (
                <Badge variant="outline" className="text-red-600 border-red-600">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  {validationErrors.length} Error{validationErrors.length > 1 ? 's' : ''}
                </Badge>
              )}
              {isValidating && (
                <Badge variant="outline">
                  <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                  Validating
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="editor">Query Editor</TabsTrigger>
              <TabsTrigger value="parameters">Parameters</TabsTrigger>
              <TabsTrigger value="metadata">Save Query</TabsTrigger>
            </TabsList>

            <TabsContent value="editor" className="space-y-4">
              <div className="border rounded-md">
                <Editor
                  height="400px"
                  language="sql"
                  value={query}
                  onMount={handleEditorDidMount}
                  options={{
                    readOnly,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    fontSize: 14,
                    wordWrap: 'on',
                    automaticLayout: true,
                    suggestOnTriggerCharacters: true,
                    acceptSuggestionOnEnter: 'on',
                    tabCompletion: 'on',
                    quickSuggestions: true,
                    lineNumbers: 'on',
                    rulers: [80, 120],
                    bracketPairColorization: { enabled: true }
                  }}
                  theme="vs-light"
                />
              </div>

              {validationErrors.length > 0 && (
                <div className="rounded-md bg-red-50 p-4 border border-red-200">
                  <div className="flex">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        Query Validation Errors
                      </h3>
                      <div className="mt-2 text-sm text-red-700">
                        <ul className="list-disc pl-5 space-y-1">
                          {validationErrors.map((error, index) => (
                            <li key={index}>{error}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Button 
                  onClick={executeQuery} 
                  disabled={!!executeMutation.isPending || validationErrors.length > 0 || !query.trim()}
                  data-testid="button-execute-query"
                >
                  {executeMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  Execute (Ctrl+Enter)
                </Button>
                <Button 
                  variant="outline" 
                  onClick={exportQuery}
                  disabled={validationErrors.length > 0 || !query.trim()}
                  data-testid="button-export-query"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Button variant="outline" size="sm">
                  <Database className="h-4 w-4 mr-2" />
                  Schema
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="parameters" className="space-y-4">
              {parameters.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Database className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No parameters detected in your query.</p>
                  <p className="text-sm">Use `:paramName` syntax to add parameters.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Query Parameters</h3>
                  {parameters.map((param, index) => (
                    <div key={index} className="grid grid-cols-4 gap-4 items-end">
                      <div>
                        <Label>Parameter Name</Label>
                        <Input 
                          value={param.name} 
                          disabled 
                          className="bg-gray-50"
                        />
                      </div>
                      <div>
                        <Label>Type</Label>
                        <Input 
                          value={param.type} 
                          disabled 
                          className="bg-gray-50"
                        />
                      </div>
                      <div>
                        <Label>Value</Label>
                        <Input
                          value={paramValues[param.name] || ''}
                          onChange={(e) => handleParameterChange(param.name, e.target.value)}
                          placeholder={`Enter ${param.name}`}
                          data-testid={`input-param-${param.name}`}
                        />
                      </div>
                      <div>
                        {param.required && (
                          <Badge variant="outline" className="text-red-600 border-red-600">
                            Required
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="metadata" className="space-y-4">
              {!readOnly && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="queryName">Query Name *</Label>
                    <Input
                      id="queryName"
                      value={queryName}
                      onChange={(e) => setQueryName(e.target.value)}
                      placeholder="e.g., Monthly Revenue Analysis"
                      data-testid="input-query-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="queryDescription">Description</Label>
                    <Textarea
                      id="queryDescription"
                      value={queryDescription}
                      onChange={(e) => setQueryDescription(e.target.value)}
                      placeholder="Describe what this query does..."
                      rows={3}
                      data-testid="textarea-query-description"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button 
                      onClick={saveQuery}
                      disabled={!!saveMutation.isPending || !queryName.trim() || !query.trim()}
                      data-testid="button-save-query"
                    >
                      {saveMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      {queryId ? 'Update Query' : 'Save Query'}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}