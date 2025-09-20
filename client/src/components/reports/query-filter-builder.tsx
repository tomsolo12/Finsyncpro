import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { 
  Plus, 
  Trash2, 
  Filter, 
  Calendar as CalendarIcon,
  Code,
  RotateCcw,
  Copy
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import type { QueryFilter, FilterOperator, FilterValue } from '@shared/schema';

interface FilterRule extends QueryFilter {
  id: string;
}

interface QueryFilterBuilderProps {
  onFiltersChange?: (filters: FilterRule[], whereClause: string, params: any[]) => void;
  initialFilters?: FilterRule[];
  availableFields?: Array<{
    name: string;
    label: string;
    type: 'string' | 'number' | 'date' | 'boolean';
    table?: string;
  }>;
}

const DEFAULT_FIELDS = [
  { name: 'created_at', label: 'Created Date', type: 'date' as const },
  { name: 'updated_at', label: 'Updated Date', type: 'date' as const },
  { name: 'amount', label: 'Amount', type: 'number' as const },
  { name: 'status', label: 'Status', type: 'string' as const },
  { name: 'category', label: 'Category', type: 'string' as const },
  { name: 'description', label: 'Description', type: 'string' as const },
  { name: 'user_id', label: 'User ID', type: 'number' as const },
  { name: 'active', label: 'Active', type: 'boolean' as const },
];

const OPERATORS: Record<string, FilterOperator[]> = {
  string: ['eq', 'neq', 'like', 'in'],
  number: ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'between', 'in'],
  date: ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'between'],
  boolean: ['eq', 'neq'],
};

const OPERATOR_LABELS: Record<FilterOperator, string> = {
  eq: 'Equals',
  neq: 'Not Equals',
  gt: 'Greater Than',
  gte: 'Greater Than or Equal',
  lt: 'Less Than',
  lte: 'Less Than or Equal',
  like: 'Contains',
  in: 'In List',
  between: 'Between',
};

export default function QueryFilterBuilder({ 
  onFiltersChange,
  initialFilters = [],
  availableFields = DEFAULT_FIELDS 
}: QueryFilterBuilderProps) {
  const [filters, setFilters] = useState<FilterRule[]>(initialFilters);
  const [showSqlPreview, setShowSqlPreview] = useState(false);
  const { toast } = useToast();

  const generateId = () => `filter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const addFilter = () => {
    const newFilter: FilterRule = {
      id: generateId(),
      field: availableFields[0]?.name || 'created_at',
      operator: 'eq',
      value: '',
      dataType: availableFields[0]?.type || 'string',
    };
    
    setFilters(prev => [...prev, newFilter]);
  };

  const updateFilter = (id: string, updates: Partial<FilterRule>) => {
    setFilters(prev => prev.map(filter => 
      filter.id === id ? { ...filter, ...updates } : filter
    ));
  };

  const removeFilter = (id: string) => {
    setFilters(prev => prev.filter(filter => filter.id !== id));
  };

  const clearFilters = () => {
    setFilters([]);
    toast({
      title: "Filters cleared",
      description: "All filters have been removed.",
    });
  };

  const generateWhereClause = (filters: FilterRule[]): { whereClause: string; params: any[] } => {
    if (filters.length === 0) {
      return { whereClause: '', params: [] };
    }

    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    filters.forEach(filter => {
      const { field, operator, value, dataType } = filter;
      
      if (!value && value !== 0 && value !== false) return;

      let condition = '';
      
      switch (operator) {
        case 'eq':
          condition = `${field} = $${paramIndex}`;
          params.push(convertValue(value, dataType));
          paramIndex++;
          break;
          
        case 'neq':
          condition = `${field} != $${paramIndex}`;
          params.push(convertValue(value, dataType));
          paramIndex++;
          break;
          
        case 'gt':
          condition = `${field} > $${paramIndex}`;
          params.push(convertValue(value, dataType));
          paramIndex++;
          break;
          
        case 'gte':
          condition = `${field} >= $${paramIndex}`;
          params.push(convertValue(value, dataType));
          paramIndex++;
          break;
          
        case 'lt':
          condition = `${field} < $${paramIndex}`;
          params.push(convertValue(value, dataType));
          paramIndex++;
          break;
          
        case 'lte':
          condition = `${field} <= $${paramIndex}`;
          params.push(convertValue(value, dataType));
          paramIndex++;
          break;
          
        case 'like':
          condition = `${field} ILIKE $${paramIndex}`;
          params.push(`%${value}%`);
          paramIndex++;
          break;
          
        case 'in':
          const inValues = Array.isArray(value) 
            ? value 
            : String(value).split(',').map(v => v.trim());
          
          if (inValues.length > 0) {
            const placeholders = inValues.map(() => `$${paramIndex++}`).join(', ');
            condition = `${field} IN (${placeholders})`;
            params.push(...inValues.map(v => convertValue(v, dataType)));
          }
          break;
          
        case 'between':
          if (Array.isArray(value) && value.length === 2) {
            condition = `${field} BETWEEN $${paramIndex} AND $${paramIndex + 1}`;
            params.push(convertValue(value[0], dataType), convertValue(value[1], dataType));
            paramIndex += 2;
          }
          break;
      }
      
      if (condition) {
        conditions.push(condition);
      }
    });

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { whereClause, params };
  };

  const convertValue = (value: any, dataType: string): any => {
    if (value === null || value === undefined || value === '') return null;
    
    switch (dataType) {
      case 'number':
        return Number(value);
      case 'boolean':
        return Boolean(value);
      case 'date':
        return value instanceof Date ? value.toISOString() : value;
      default:
        return String(value);
    }
  };

  const getFieldType = (fieldName: string): string => {
    const field = availableFields.find(f => f.name === fieldName);
    return field?.type || 'string';
  };

  const renderValueInput = (filter: FilterRule) => {
    const { id, operator, value, dataType } = filter;

    if (operator === 'between') {
      const betweenValue = Array.isArray(value) ? value : ['', ''];
      return (
        <div className="flex items-center space-x-2">
          {dataType === 'date' ? (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-32 justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {betweenValue[0] ? format(parseISO(betweenValue[0]), 'MMM d, yyyy') : 'Start date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={betweenValue[0] ? parseISO(betweenValue[0]) : undefined}
                    onSelect={(date) => {
                      const newValue = [...betweenValue];
                      newValue[0] = date ? date.toISOString().split('T')[0] : '';
                      updateFilter(id, { value: newValue });
                    }}
                  />
                </PopoverContent>
              </Popover>
              <span>to</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-32 justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {betweenValue[1] ? format(parseISO(betweenValue[1]), 'MMM d, yyyy') : 'End date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={betweenValue[1] ? parseISO(betweenValue[1]) : undefined}
                    onSelect={(date) => {
                      const newValue = [...betweenValue];
                      newValue[1] = date ? date.toISOString().split('T')[0] : '';
                      updateFilter(id, { value: newValue });
                    }}
                  />
                </PopoverContent>
              </Popover>
            </>
          ) : (
            <>
              <Input
                type={dataType === 'number' ? 'number' : 'text'}
                value={betweenValue[0] || ''}
                onChange={(e) => {
                  const newValue = [...betweenValue];
                  newValue[0] = e.target.value;
                  updateFilter(id, { value: newValue });
                }}
                placeholder="Min"
                className="w-24"
              />
              <span>to</span>
              <Input
                type={dataType === 'number' ? 'number' : 'text'}
                value={betweenValue[1] || ''}
                onChange={(e) => {
                  const newValue = [...betweenValue];
                  newValue[1] = e.target.value;
                  updateFilter(id, { value: newValue });
                }}
                placeholder="Max"
                className="w-24"
              />
            </>
          )}
        </div>
      );
    }

    if (operator === 'in') {
      return (
        <Input
          value={Array.isArray(value) ? value.join(', ') : String(value || '')}
          onChange={(e) => updateFilter(id, { value: e.target.value })}
          placeholder="value1, value2, value3"
          className="flex-1"
        />
      );
    }

    if (dataType === 'boolean') {
      return (
        <Switch
          checked={Boolean(value)}
          onCheckedChange={(checked) => updateFilter(id, { value: checked })}
        />
      );
    }

    if (dataType === 'date') {
      return (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-64 justify-start text-left font-normal",
                !value && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {value ? format(parseISO(String(value)), 'PPP') : 'Pick a date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={value ? parseISO(String(value)) : undefined}
              onSelect={(date) => {
                updateFilter(id, { value: date ? date.toISOString().split('T')[0] : '' });
              }}
            />
          </PopoverContent>
        </Popover>
      );
    }

    return (
      <Input
        type={dataType === 'number' ? 'number' : 'text'}
        value={String(value || '')}
        onChange={(e) => updateFilter(id, { value: e.target.value })}
        placeholder={`Enter ${dataType} value`}
        className="flex-1"
      />
    );
  };

  useEffect(() => {
    const { whereClause, params } = generateWhereClause(filters);
    onFiltersChange?.(filters, whereClause, params);
  }, [filters, onFiltersChange]);

  const { whereClause, params } = generateWhereClause(filters);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "The WHERE clause has been copied to your clipboard.",
    });
  };

  return (
    <div className="space-y-4" data-testid="query-filter-builder">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Query Filters
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge variant="outline">
                {filters.length} Filter{filters.length !== 1 ? 's' : ''}
              </Badge>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setShowSqlPreview(!showSqlPreview)}
                data-testid="button-toggle-sql-preview"
              >
                <Code className="h-4 w-4 mr-2" />
                {showSqlPreview ? 'Hide' : 'Show'} SQL
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {filters.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Filter className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No filters applied</p>
              <p className="text-sm">Add filters to refine your query results.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filters.map((filter, index) => (
                <div key={filter.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                  {index > 0 && (
                    <Badge variant="secondary" className="text-xs">AND</Badge>
                  )}
                  
                  <div className="flex-1 grid grid-cols-12 gap-3 items-center">
                    {/* Field Selection */}
                    <div className="col-span-3">
                      <Select
                        value={filter.field}
                        onValueChange={(value) => {
                          const fieldType = getFieldType(value);
                          const validOperators = OPERATORS[fieldType];
                          const newOperator = validOperators.includes(filter.operator) 
                            ? filter.operator 
                            : validOperators[0];
                          
                          updateFilter(filter.id, { 
                            field: value,
                            dataType: fieldType,
                            operator: newOperator,
                            value: '' // Reset value when field changes
                          });
                        }}
                      >
                        <SelectTrigger data-testid={`select-field-${filter.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {availableFields.map(field => (
                            <SelectItem key={field.name} value={field.name}>
                              {field.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Operator Selection */}
                    <div className="col-span-2">
                      <Select
                        value={filter.operator}
                        onValueChange={(value: FilterOperator) => {
                          updateFilter(filter.id, { 
                            operator: value,
                            value: value === 'between' ? ['', ''] : '' // Reset value for between operator
                          });
                        }}
                      >
                        <SelectTrigger data-testid={`select-operator-${filter.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {OPERATORS[filter.dataType]?.map(op => (
                            <SelectItem key={op} value={op}>
                              {OPERATOR_LABELS[op]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Value Input */}
                    <div className="col-span-6">
                      {renderValueInput(filter)}
                    </div>

                    {/* Remove Button */}
                    <div className="col-span-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFilter(filter.id)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        data-testid={`button-remove-filter-${filter.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              <Button 
                onClick={addFilter} 
                variant="outline" 
                size="sm"
                data-testid="button-add-filter"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Filter
              </Button>
              {filters.length > 0 && (
                <Button 
                  onClick={clearFilters} 
                  variant="ghost" 
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                  data-testid="button-clear-filters"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Clear All
                </Button>
              )}
            </div>
          </div>

          {showSqlPreview && whereClause && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Generated WHERE Clause:</Label>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => copyToClipboard(whereClause)}
                    data-testid="button-copy-where-clause"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>
                <div className="bg-gray-50 p-3 rounded-md border font-mono text-sm">
                  <code className="text-blue-600">{whereClause}</code>
                </div>
                {params.length > 0 && (
                  <>
                    <Label className="text-sm font-medium">Parameters:</Label>
                    <div className="bg-gray-50 p-3 rounded-md border">
                      <div className="space-y-1">
                        {params.map((param, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">
                              ${index + 1}
                            </Badge>
                            <span className="font-mono text-sm">
                              {typeof param === 'string' ? `"${param}"` : String(param)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}