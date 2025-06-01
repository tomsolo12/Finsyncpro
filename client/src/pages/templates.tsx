import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Search, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter,
  DialogClose 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectTrigger, 
  SelectValue, 
  SelectContent, 
  SelectItem 
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";

// Define template type
interface Template {
  id: number;
  name: string;
  description: string;
  category: string;
  tags: string[];
  popularity: string;
  createdBy: number;
}

export default function Templates() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Templates");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    category: "",
    tags: ""
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch templates from the API
  const { data: templates, isLoading, error } = useQuery<Template[]>({
    queryKey: ['/api/templates'],
    queryFn: async () => {
      const response = await fetch('/api/templates');
      if (!response.ok) {
        throw new Error('Failed to fetch templates');
      }
      return response.json() as Promise<Template[]>;
    }
  });

  // Handle API errors
  if (error) {
    toast({
      title: "Error loading templates",
      description: (error as Error).message,
      variant: "destructive",
    });
  }

  // Compute categories from templates
  const categoryMap = new Map<string, number>();
  
  if (templates) {
    // Start with "All Templates" category
    categoryMap.set("All Templates", templates.length);
    
    // Add other categories from template data
    templates.forEach((template: Template) => {
      if (template.category) {
        const count = categoryMap.get(template.category) || 0;
        categoryMap.set(template.category, count + 1);
      }
    });
  }
  
  const categories = Array.from(categoryMap).map(([name, count]) => ({
    name,
    count,
    selected: name === selectedCategory
  }));

  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory(categoryName);
  };

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: async (templateData: { name: string, description: string, category: string, tags: string[] }) => {
      const response = await apiRequest('POST', '/api/templates', templateData);
      return response.json();
    },
    onSuccess: () => {
      // Reset form
      setNewTemplate({
        name: "",
        description: "",
        category: "",
        tags: ""
      });
      
      // Close dialog
      setCreateDialogOpen(false);
      
      // Show success toast
      toast({
        title: "Template created",
        description: "Your custom template has been created successfully.",
      });
      
      // Invalidate templates query to refetch
      queryClient.invalidateQueries({ queryKey: ['/api/templates'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create template",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Handle form submission
  const handleCreateTemplate = () => {
    // Validate form
    if (!newTemplate.name) {
      toast({
        title: "Validation error",
        description: "Template name is required",
        variant: "destructive",
      });
      return;
    }
    
    if (!newTemplate.category) {
      toast({
        title: "Validation error",
        description: "Category is required",
        variant: "destructive",
      });
      return;
    }
    
    // Convert tags string to array
    const tags = newTemplate.tags
      ? newTemplate.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      : [];
      
    // Submit mutation
    createTemplateMutation.mutate({
      name: newTemplate.name,
      description: newTemplate.description,
      category: newTemplate.category,
      tags
    });
  };
  
  // Filter templates based on search query and selected category
  const filteredTemplates = templates 
    ? templates.filter((template: Template) => 
        // Filter by search query
        (template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (template.tags && template.tags.some((tag: string) => 
          tag.toLowerCase().includes(searchQuery.toLowerCase())
        ))) &&
        // Filter by category
        (selectedCategory === "All Templates" || template.category === selectedCategory)
      )
    : [];

  return (
    <div className="min-h-screen flex">
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <div className={`md:static fixed inset-y-0 left-0 z-50 transition-transform duration-300 transform ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}>
        <Sidebar />
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <h1 className="text-2xl font-semibold text-primary">Automation Templates</h1>
              <div className="mt-3 md:mt-0 flex space-x-3">
                <Button 
                  className="inline-flex items-center"
                  onClick={() => setCreateDialogOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Custom Template
                </Button>
              </div>
              
              {/* Create Template Dialog */}
              <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Create Custom Template</DialogTitle>
                    <DialogDescription>
                      Create a new automation template to streamline your financial workflows.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Template Name <span className="text-red-500">*</span></Label>
                      <Input
                        id="name"
                        placeholder="e.g., Monthly Financial Close"
                        value={newTemplate.name}
                        onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe what this template does..."
                        value={newTemplate.description}
                        onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                        className="min-h-[100px]"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="category">Category <span className="text-red-500">*</span></Label>
                      <Select 
                        value={newTemplate.category}
                        onValueChange={(value) => setNewTemplate({...newTemplate, category: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Accounting">Accounting</SelectItem>
                          <SelectItem value="Compliance">Compliance</SelectItem>
                          <SelectItem value="Reporting">Reporting</SelectItem>
                          <SelectItem value="Budgeting">Budgeting</SelectItem>
                          <SelectItem value="Approvals">Approvals</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="tags">Tags (comma-separated)</Label>
                      <Input
                        id="tags"
                        placeholder="e.g., finance, monthly, reconciliation"
                        value={newTemplate.tags}
                        onChange={(e) => setNewTemplate({...newTemplate, tags: e.target.value})}
                      />
                      <p className="text-sm text-gray-500">Add tags to help organize and find your templates</p>
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      onClick={handleCreateTemplate}
                      disabled={createTemplateMutation.isPending}
                    >
                      {createTemplateMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating...
                        </>
                      ) : "Create Template"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            
            {/* Search and Filters */}
            <div className="mb-6">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search templates..."
                  className="pl-10 pr-4 py-2 w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Categories Sidebar */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Categories</CardTitle>
                  </CardHeader>
                  <CardContent className="px-2">
                    {isLoading ? (
                      <div className="flex justify-center items-center py-4">
                        <Loader2 className="h-8 w-8 animate-spin text-accent" />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {categories.map(category => (
                          <Button
                            key={category.name}
                            variant={category.selected ? "secondary" : "ghost"}
                            className={`w-full justify-between ${category.selected ? 'bg-accent/10 text-accent' : ''}`}
                            onClick={() => handleCategorySelect(category.name)}
                          >
                            {category.name}
                            <Badge 
                              variant="outline" 
                              className="ml-2 bg-gray-100 text-gray-700 border-gray-300"
                            >
                              {category.count}
                            </Badge>
                          </Button>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              {/* Templates Grid */}
              <div className="lg:col-span-3">
                {isLoading ? (
                  <div className="flex justify-center items-center py-12">
                    <Loader2 className="h-12 w-12 animate-spin text-accent" />
                  </div>
                ) : filteredTemplates.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-lg text-gray-500">No templates found. Try a different search or category.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredTemplates.map((template: Template) => (
                      <Card key={template.id} className="hover:shadow-md transition-shadow duration-200">
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg">{template.name}</CardTitle>
                            <Badge 
                              variant="outline" 
                              className="bg-green-50 text-green-700 border-green-200"
                            >
                              {template.category}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                          <div className="flex flex-wrap gap-2 mb-4">
                            {template.tags && template.tags.map((tag: string) => (
                              <Badge 
                                key={tag} 
                                variant="outline" 
                                className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-600">
                              Popularity: <span className="font-medium text-gray-800">{template.popularity}</span>
                            </span>
                            <Button 
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() => {
                                // In a real app, this would start creating a workflow from this template
                                toast({
                                  title: "Template selected",
                                  description: `You selected the ${template.name} template.`,
                                });
                              }}
                            >
                              Use Template
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
