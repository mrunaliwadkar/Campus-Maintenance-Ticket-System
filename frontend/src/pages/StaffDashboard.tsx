import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

interface UserRef {
  _id: string;
  name: string;
  email: string;
  role: string;
}

interface Ticket {
  _id: string;
  title: string;
  status: string;
  priority: string;
  category: string;
  building: string;
  roomNumber: string;
  createdAt: string;
  createdBy: UserRef;
  assignedTo?: UserRef;
}

const StaffDashboard: React.FC = () => {
  const { user, logout } = useAuth();

  const { data: tickets, isLoading, error, refetch } = useQuery<Ticket[], Error>({
    queryKey: ['assignedTickets', user?.id],
    queryFn: async () => {
      const res = await api.get('/tickets', { params: { assignedTo: user?.id } });
      return res.data;
    },
    enabled: !!user
  });

  useEffect(() => {
    refetch();
  }, []);

  if (!user) return null;

  const priorityColor = (p: string) => {
    switch (p) {
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'High': return 'bg-orange-100 text-orange-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const statusColor = (s: string) => {
    switch (s) {
      case 'Open': return 'bg-blue-100 text-blue-800';
      case 'Assigned': return 'bg-purple-100 text-purple-800';
      case 'In Progress': return 'bg-yellow-100 text-yellow-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      case 'Closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusChange = async (ticketId: string, newStatus: string) => {
    try {
      await api.post(`/tickets/${ticketId}/status`, { status: newStatus });
      refetch();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Staff Dashboard</h1>
          <p className="text-gray-500 mt-1">Tickets assigned to you</p>
        </div>
        <div className="flex items-center space-x-4">
          <span className="font-medium">{user.name} ({user.role})</span>
          <button onClick={logout} className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300">Logout</button>
        </div>
      </header>

      {isLoading && <p>Loading assigned tickets…</p>}
      {error && <p className="text-red-600">Error loading tickets: {error.message}</p>}

      {tickets && tickets.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Title</th>
                <th className="p-3 text-left">Category</th>
                <th className="p-3 text-left">Building</th>
                <th className="p-3 text-left">Priority</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Created By</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(ticket => (
                <tr key={ticket._id} className="border-t hover:bg-gray-50">
                  <td className="p-3 font-medium">{ticket.title}</td>
                  <td className="p-3">{ticket.category}</td>
                  <td className="p-3">{ticket.building}-{ticket.roomNumber}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${priorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${statusColor(ticket.status)}`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-gray-600">
                    {ticket.createdBy?.name || 'Unknown'}
                  </td>
                  <td className="p-3">
                    {ticket.status === 'Assigned' && (
                      <button
                        onClick={() => handleStatusChange(ticket._id, 'In Progress')}
                        className="px-2 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600 mr-1"
                      >
                        Start Work
                      </button>
                    )}
                    {ticket.status === 'In Progress' && (
                      <button
                        onClick={() => handleStatusChange(ticket._id, 'Resolved')}
                        className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !isLoading && <p className="text-gray-500">No tickets assigned to you yet.</p>
      )}
    </div>
  );
};

export default StaffDashboard;
