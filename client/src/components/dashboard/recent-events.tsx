import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Filter, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";

interface Event {
  id: string;
  name: string;
  type: string;
  user: string;
  status: 'completed' | 'in_progress' | 'failed' | 'pending';
  timestamp: string;
  icon: string;
}

interface RecentEventsProps {
  events: Event[];
}

export default function RecentEvents({ events }: RecentEventsProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;
  
  const totalPages = Math.ceil(events.length / itemsPerPage);
  const currentEvents = events.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (status: Event['status']) => {
    switch (status) {
      case 'completed':
        return <Badge variant="outline" className="bg-success/10 text-success border-success/20">Completed</Badge>;
      case 'in_progress':
        return <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">In Progress</Badge>;
      case 'failed':
        return <Badge variant="outline" className="bg-error/10 text-error border-error/20">Failed</Badge>;
      case 'pending':
        return <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">Pending</Badge>;
      default:
        return <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">Unknown</Badge>;
    }
  };

  const getIconForEvent = (iconName: string) => {
    return (
      <div className="flex-shrink-0 h-8 w-8 rounded-md bg-accent bg-opacity-10 flex items-center justify-center text-accent">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={iconName} />
        </svg>
      </div>
    );
  };

  return (
    <Card className="bg-white rounded-xl shadow-card p-6 lg:col-span-2">
      <CardHeader className="p-0 mb-6">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-primary">Recent Events</CardTitle>
          <div className="flex space-x-2">
            <Button variant="ghost" size="icon">
              <Filter className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Download className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Event</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">User</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Date/Time</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentEvents.map((event) => (
                <TableRow key={event.id}>
                  <TableCell>
                    <div className="flex items-center">
                      {getIconForEvent(event.icon)}
                      <div className="ml-3">
                        <div className="text-sm font-medium text-secondary">{event.name}</div>
                        <div className="text-xs text-gray-500">{event.type}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-secondary">{event.user}</TableCell>
                  <TableCell>{getStatusBadge(event.status)}</TableCell>
                  <TableCell className="text-sm text-gray-500">{event.timestamp}</TableCell>
                  <TableCell>
                    <Button variant="link" className="text-accent hover:text-accent-dark p-0">View</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        <div className="pt-4 flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              
              {Array.from({ length: totalPages }).map((_, index) => (
                <PaginationItem key={index}>
                  <PaginationLink
                    onClick={() => setCurrentPage(index + 1)}
                    isActive={currentPage === index + 1}
                  >
                    {index + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardContent>
    </Card>
  );
}
