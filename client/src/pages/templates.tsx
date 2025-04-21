import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function Templates() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Template categories with counts
  const categories = [
    { name: "All Templates", count: 24, selected: true },
    { name: "Accounting", count: 8, selected: false },
    { name: "Compliance", count: 6, selected: false },
    { name: "Reporting", count: 5, selected: false },
    { name: "Budgeting", count: 3, selected: false },
    { name: "Approvals", count: 2, selected: false },
  ];

  // Template data - in a real app this would come from an API
  const templates = [
    {
      id: "1",
      name: "Monthly Financial Close",
      description: "Automates end-of-month accounting procedures and reconciliations.",
      category: "Accounting",
      popularity: "High",
      tags: ["Accounting", "Month-End", "Reconciliation"],
    },
    {
      id: "2",
      name: "Expense Approval Workflow",
      description: "Multi-level approval process for expense claims with automated notifications.",
      category: "Approvals",
      popularity: "High",
      tags: ["Expenses", "Approvals", "Workflow"],
    },
    {
      id: "3",
      name: "Budget Variance Analysis",
      description: "Compare actual vs budgeted figures with automated alerts for significant variances.",
      category: "Budgeting",
      popularity: "Medium",
      tags: ["Budget", "Analysis", "Reporting"],
    },
    {
      id: "4",
      name: "Financial Statement Generator",
      description: "Automatically compiles balance sheets, income statements, and cash flow statements.",
      category: "Reporting",
      popularity: "High",
      tags: ["Financial Statements", "Reporting", "Compliance"],
    },
    {
      id: "5",
      name: "Tax Filing Preparation",
      description: "Gathers and organizes data for quarterly and annual tax filings.",
      category: "Compliance",
      popularity: "Medium",
      tags: ["Tax", "Compliance", "Quarterly"],
    },
    {
      id: "6",
      name: "Accounts Receivable Aging",
      description: "Tracks and categorizes outstanding customer payments with automatic follow-up.",
      category: "Accounting",
      popularity: "Medium",
      tags: ["AR", "Collections", "Cash Flow"],
    },
  ];

  const filteredTemplates = templates.filter(template => 
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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
                <Button className="inline-flex items-center">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Custom Template
                </Button>
              </div>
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
                    <div className="space-y-2">
                      {categories.map(category => (
                        <Button
                          key={category.name}
                          variant={category.selected ? "secondary" : "ghost"}
                          className={`w-full justify-between ${category.selected ? 'bg-accent/10 text-accent' : ''}`}
                        >
                          {category.name}
                          <Badge variant="secondary" className="ml-2">{category.count}</Badge>
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Templates Grid */}
              <div className="lg:col-span-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredTemplates.map(template => (
                    <Card key={template.id} className="hover:shadow-md transition-shadow duration-200">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <Badge variant="outline" className="bg-accent/10 text-accent border-0">{template.category}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-500 mb-4">{template.description}</p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {template.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="bg-gray-100 text-secondary">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            Popularity: <span className="font-medium">{template.popularity}</span>
                          </span>
                          <Button className="text-accent bg-accent/10 hover:bg-accent hover:text-white">
                            Use Template
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
