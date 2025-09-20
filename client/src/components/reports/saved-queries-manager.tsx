import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Save, 
  Search, 
  Play,
  Edit,
  Trash2,
  Share2,
  Copy,
  Eye,
  Clock,
  Users,
  Lock,
  MoreHorizontal,
  Plus,
  Bookmark,
  Tag,
  Download,
  RefreshCw
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { ReportQuery } from '@shared/schema';

interface SavedQueriesManagerProps {
  onQuerySelect?: (query: ReportQuery) => void;
  onQueryExecute?: (query: ReportQuery) => void;
  currentUserId?: number;
  currentUserRole?: string;
}

interface QueryWithRuns extends ReportQuery {
  recentRuns?: Array<{
    id: number;
    runBy: number;
    startedAt: string;
    status: string;
    rowCount?: number;
  }>;
}

const PREDEFINED_TEMPLATES = [
  {
    name: 'Monthly Revenue Report',
    description: 'Monthly revenue breakdown by category and source',
    sql: 'SELECT DATE_TRUNC(\'month\', created_at) as month, category, SUM(amount) as total_revenue FROM transactions WHERE amount > 0 GROUP BY month, category ORDER BY month DESC, total_revenue DESC',
    category: 'Financial',
    tags: ['revenue', 'monthly', 'financial']
  },
  {
    name: 'User Activity Analysis',
    description: 'User engagement metrics and activity patterns',
    sql: 'SELECT u.username, COUNT(al.id) as actions, MAX(al.timestamp) as last_active FROM users u LEFT JOIN audit_logs al ON u.id = al.user GROUP BY u.id, u.username ORDER BY actions DESC',
    category: 'Analytics',
    tags: ['users', 'activity', 'engagement']
  },
  {
    name: 'Workflow Performance',
    description: 'Workflow completion rates and performance metrics',
    sql: 'SELECT w.name, w.status, COUNT(*) as total, AVG(w.progress) as avg_progress FROM workflows w GROUP BY w.name, w.status ORDER BY total DESC',
    category: 'Operations',
    tags: ['workflows', 'performance', 'metrics']
  },
  {
    name: 'Top Expense Categories',
    description: 'Analysis of highest expense categories this quarter',
    sql: 'SELECT category, COUNT(*) as transaction_count, SUM(ABS(amount)) as total_expenses FROM transactions WHERE amount < 0 AND created_at >= DATE_TRUNC(\'quarter\', CURRENT_DATE) GROUP BY category ORDER BY total_expenses DESC LIMIT 10',
    category: 'Financial',
    tags: ['expenses', 'quarterly', 'analysis']
  }
];

export default function SavedQueriesManager({ 
  onQuerySelect,
  onQueryExecute,
  currentUserId,
  currentUserRole = 'analyst'
}: SavedQueriesManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedQuery, setSelectedQuery] = useState<ReportQuery | null>(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareSettings, setShareSettings] = useState({
    visibility: 'private' as 'private' | 'team',
    rolesAllowed: [currentUserRole]
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch saved queries
  const { data: savedQueries = [], isLoading } = useQuery<QueryWithRuns[]>({
    queryKey: ['/api/reporting/queries'],
    queryFn: async () => {
      const response = await fetch('/api/reporting/queries', {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch queries: ${response.statusText}`);
      }
      const queries = await response.json() as ReportQuery[];
      
      // Fetch recent runs for each query
      const queriesWithRuns = await Promise.all(
        queries.map(async (query) => {
          try {
            const runsResponse = await fetch(`/api/reporting/queries/${query.id}/runs`, {
              credentials: 'include'
            });
            if (runsResponse.ok) {
              const runs = await runsResponse.json();
              return {
                ...query,
                recentRuns: runs.slice(0, 3) // Keep only 3 most recent runs
              };
            }
            return { ...query, recentRuns: [] };
          } catch (error) {
            return { ...query, recentRuns: [] };
          }
        })
      );
      
      return queriesWithRuns;
    }
  });

  // Delete query mutation
  const deleteMutation = useMutation({
    mutationFn: async (queryId: number) => {
      const response = await fetch(`/api/reporting/queries/${queryId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error(`Failed to delete query: ${response.statusText}`);
      }
      // Handle 204 No Content response properly
      if (response.status === 204) {
        return null;
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Query deleted",
        description: "The saved query has been deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reporting/queries'] });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete query",
        variant: "destructive",
      });
    }
  });

  // Update query sharing mutation
  const updateSharingMutation = useMutation({
    mutationFn: async (data: { queryId: number; visibility: string; rolesAllowed: string[] }) => {
      const response = await fetch(`/api/reporting/queries/${data.queryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visibility: data.visibility,
          rolesAllowed: data.rolesAllowed
        }),
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error(`Failed to update sharing: ${response.statusText}`);
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sharing updated",
        description: "Query sharing settings have been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reporting/queries'] });
      setIsShareDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message || "Failed to update sharing settings",
        variant: "destructive",
      });
    }
  });

  // Create query from template mutation
  const createFromTemplateMutation = useMutation({
    mutationFn: async (template: typeof PREDEFINED_TEMPLATES[0]) => {
      const response = await fetch('/api/reporting/queries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: template.name,
          description: template.description,
          sql: template.sql,
          visibility: 'private',
          rolesAllowed: [currentUserRole],
          paramsSchemaJson: []
        }),
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error(`Failed to create query: ${response.statusText}`);
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Template created",
        description: "Query template has been saved to your library.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reporting/queries'] });
    },
    onError: (error: any) => {
      toast({
        title: "Creation failed",
        description: error.message || "Failed to create query from template",
        variant: "destructive",
      });
    }
  });

  const filteredQueries = savedQueries.filter(query => {
    const searchMatch = !searchQuery || 
      query.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      query.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return searchMatch;
  });

  const categories = Array.from(new Set(savedQueries.map(q => 'Custom'))).concat(['Templates']);

  const canEditQuery = (query: ReportQuery) => {
    return currentUserRole === 'admin' || query.createdBy === currentUserId;
  };

  const canDeleteQuery = (query: ReportQuery) => {
    return currentUserRole === 'admin' || query.createdBy === currentUserId;
  };

  const handleQueryAction = (query: ReportQuery, action: 'select' | 'execute' | 'edit' | 'delete' | 'share') => {
    switch (action) {
      case 'select':
        onQuerySelect?.(query);
        break;
      case 'execute':
        onQueryExecute?.(query);
        break;
      case 'edit':
        onQuerySelect?.(query);
        break;
      case 'delete':
        if (confirm('Are you sure you want to delete this query?')) {
          deleteMutation.mutate(query.id);
        }
        break;
      case 'share':
        setSelectedQuery(query);
        setShareSettings({
          visibility: query.visibility as 'private' | 'team',
          rolesAllowed: query.rolesAllowed
        });
        setIsShareDialogOpen(true);
        break;
    }
  };

  const handleUpdateSharing = () => {
    if (selectedQuery) {
      updateSharingMutation.mutate({
        queryId: selectedQuery.id,
        visibility: shareSettings.visibility,
        rolesAllowed: shareSettings.rolesAllowed
      });
    }
  };

  const copyQueryToClipboard = (sql: string) => {
    navigator.clipboard.writeText(sql);
    toast({
      title: "SQL copied",
      description: "Query SQL has been copied to your clipboard.",
    });
  };

  return (
    <div className="space-y-4" data-testid="saved-queries-manager">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bookmark className="h-5 w-5" />
              Saved Queries & Templates
            </CardTitle>
            <Badge variant="outline">
              {savedQueries.length} Saved Quer{savedQueries.length !== 1 ? 'ies' : 'y'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="saved" className="space-y-4">
            <TabsList>
              <TabsTrigger value="saved">My Queries</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
              <TabsTrigger value="shared">Shared</TabsTrigger>
            </TabsList>

            {/* Search and filters */}
            <div className="flex items-center space-x-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 absolute left-3 top-2.5 text-gray-400" />
                <Input
                  placeholder="Search queries and templates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-queries"
                />
              </div>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>

            <TabsContent value="saved" className="space-y-4">
              {isLoading ? (
                <div className="text-center py-8">
                  <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">Loading saved queries...</p>
                </div>
              ) : filteredQueries.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Bookmark className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No saved queries found</p>
                  <p className="text-sm">Create and save queries to see them here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredQueries.map((query) => (
                    <Card key={query.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center space-x-2">
                              <h3 className="font-medium">{query.name}</h3>
                              <Badge variant={query.visibility === 'team' ? 'default' : 'secondary'}>
                                {query.visibility === 'team' ? (
                                  <><Users className="h-3 w-3 mr-1" /> Shared</>
                                ) : (
                                  <><Lock className="h-3 w-3 mr-1" /> Private</>
                                )}
                              </Badge>
                            </div>
                            
                            {query.description && (
                              <p className="text-sm text-gray-600">{query.description}</p>
                            )}
                            
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <div className="flex items-center space-x-1">
                                <Clock className="h-3 w-3" />
                                <span>Updated {formatDistanceToNow(new Date(query.updatedAt))} ago</span>
                              </div>
                              
                              {query.recentRuns && query.recentRuns.length > 0 && (
                                <div className="flex items-center space-x-1">
                                  <Play className="h-3 w-3" />
                                  <span>
                                    Last run {formatDistanceToNow(new Date(query.recentRuns[0].startedAt))} ago
                                  </span>
                                </div>
                              )}
                              
                              <div className="flex items-center space-x-1">
                                <Tag className="h-3 w-3" />
                                <span>Roles: {query.rolesAllowed.join(', ')}</span>
                              </div>
                            </div>

                            {/* Recent runs preview */}
                            {query.recentRuns && query.recentRuns.length > 0 && (
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-500">Recent runs:</span>
                                {query.recentRuns.slice(0, 3).map((run, index) => (
                                  <Badge 
                                    key={run.id} 
                                    variant={run.status === 'completed' ? 'outline' : 'destructive'}
                                    className="text-xs"
                                  >
                                    {run.status} ({run.rowCount || 0} rows)
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem 
                                onClick={() => handleQueryAction(query, 'execute')}
                                data-testid={`button-execute-query-${query.id}`}
                              >
                                <Play className="h-4 w-4 mr-2" />
                                Execute
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleQueryAction(query, 'select')}
                                data-testid={`button-edit-query-${query.id}`}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => copyQueryToClipboard(query.sql)}>
                                <Copy className="h-4 w-4 mr-2" />
                                Copy SQL
                              </DropdownMenuItem>
                              {canEditQuery(query) && (
                                <DropdownMenuItem 
                                  onClick={() => handleQueryAction(query, 'share')}
                                  data-testid={`button-share-query-${query.id}`}
                                >
                                  <Share2 className="h-4 w-4 mr-2" />
                                  Share Settings
                                </DropdownMenuItem>
                              )}
                              <Separator />
                              {canDeleteQuery(query) && (
                                <DropdownMenuItem 
                                  onClick={() => handleQueryAction(query, 'delete')}
                                  className="text-red-600"
                                  data-testid={`button-delete-query-${query.id}`}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="templates" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PREDEFINED_TEMPLATES.map((template, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-medium">{template.name}</h3>
                            <Badge variant="outline" className="mt-1">
                              {template.category}
                            </Badge>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => createFromTemplateMutation.mutate(template)}
                            disabled={createFromTemplateMutation.isPending}
                            data-testid={`button-use-template-${index}`}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Use Template
                          </Button>
                        </div>
                        
                        <p className="text-sm text-gray-600">{template.description}</p>
                        
                        <div className="flex items-center space-x-2">
                          {template.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        
                        <div className="bg-gray-50 p-2 rounded text-xs font-mono">
                          <code className="text-gray-700">
                            {template.sql.length > 100 
                              ? `${template.sql.substring(0, 100)}...`
                              : template.sql
                            }
                          </code>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="shared" className="space-y-4">
              <div className="text-center py-12 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Shared queries will appear here</p>
                <p className="text-sm">Queries shared by your team members.</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Query</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Visibility</Label>
              <Select 
                value={shareSettings.visibility} 
                onValueChange={(value: 'private' | 'team') => 
                  setShareSettings(prev => ({ ...prev, visibility: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">
                    <div className="flex items-center space-x-2">
                      <Lock className="h-4 w-4" />
                      <span>Private (Only you)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="team">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4" />
                      <span>Team (Selected roles)</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {shareSettings.visibility === 'team' && (
              <div>
                <Label>Allowed Roles</Label>
                <div className="space-y-2 mt-2">
                  {['admin', 'finance_manager', 'analyst'].map(role => (
                    <div key={role} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`role-${role}`}
                        checked={shareSettings.rolesAllowed.includes(role)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setShareSettings(prev => ({
                              ...prev,
                              rolesAllowed: [...prev.rolesAllowed, role]
                            }));
                          } else {
                            setShareSettings(prev => ({
                              ...prev,
                              rolesAllowed: prev.rolesAllowed.filter(r => r !== role)
                            }));
                          }
                        }}
                      />
                      <Label htmlFor={`role-${role}`} className="capitalize">
                        {role.replace('_', ' ')}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsShareDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleUpdateSharing}
                disabled={updateSharingMutation.isPending}
                data-testid="button-update-sharing"
              >
                Update Sharing
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}