import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { useQuery } from '@tanstack/react-query';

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

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [assignModalTicketId, setAssignModalTicketId] = useState<string | null>(null);
  const [staffList, setStaffList] = useState<UserRef[]>([]);

  // Fetch ALL tickets (no createdBy/assignedTo filter)
  const { data: tickets, isLoading, error, refetch } = useQuery<Ticket[], Error>({
    queryKey: ['allTickets', statusFilter],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/tickets', { params });
      return res.data;
    },
    enabled: !!user
  });

  useEffect(() => {
    refetch();
  }, [statusFilter]);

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

  const handleAssign = async (ticketId: string, staffId: string) => {
    try {
      await api.post(`/tickets/${ticketId}/assign`, { staffId });
      setAssignModalTicketId(null);
      refetch();
    } catch (err) {
      console.error('Failed to assign ticket:', err);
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

  const openAssignModal = async (ticketId: string) => {
    setAssignModalTicketId(ticketId);
    // Extract staff users from tickets data (populated assignedTo fields) or fetch separately
    // For now, collect unique staff from ticket data
    if (tickets) {
      const staffFromTickets = tickets
        .filter(t => t.assignedTo && t.assignedTo.role === 'staff')
        .map(t => t.assignedTo as UserRef);
      const unique = Array.from(new Map(staffFromTickets.map(s => [s._id, s])).values());
      setStaffList(unique);
    }
  };

  // Summary stats
  const openCount = tickets?.filter(t => t.status === 'Open').length || 0;
  const assignedCount = tickets?.filter(t => t.status === 'Assigned').length || 0;
  const inProgressCount = tickets?.filter(t => t.status === 'In Progress').length || 0;
  const resolvedCount = tickets?.filter(t => t.status === 'Resolved').length || 0;
  const totalCount = tickets?.length || 0;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage all maintenance tickets</p>
        </div>
        <div className="flex items-center space-x-4">
          <span className="font-medium">{user.name} ({user.role})</span>
          <button onClick={logout} className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300">Logout</button>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white border rounded-lg p-4 text-center shadow-sm">
          <div className="text-2xl font-bold">{totalCount}</div>
          <div className="text-gray-500 text-sm">Total</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-700">{openCount}</div>
          <div className="text-blue-600 text-sm">Open</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-700">{assignedCount}</div>
          <div className="text-purple-600 text-sm">Assigned</div>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-yellow-700">{inProgressCount}</div>
          <div className="text-yellow-600 text-sm">In Progress</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-700">{resolvedCount}</div>
          <div className="text-green-600 text-sm">Resolved</div>
        </div>
      </div>

      {/* Status Filter */}
      <div className="mb-4 flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-600">Filter:</span>
        {['', 'Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1 text-sm rounded border ${
              statusFilter === s
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {isLoading && <p>Loading tickets…</p>}
      {error && <p className="text-red-600">Error: {error.message}</p>}

      {tickets && tickets.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Title</th>
                <th className="p-3 text-left">Category</th>
                <th className="p-3 text-left">Location</th>
                <th className="p-3 text-left">Priority</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Created By</th>
                <th className="p-3 text-left">Assigned To</th>
                <th className="p-3 text-left">Created</th>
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
                  <td className="p-3 text-sm text-gray-600">{ticket.createdBy?.name || 'Unknown'}</td>
                  <td className="p-3 text-sm text-gray-600">{ticket.assignedTo?.name || '—'}</td>
                  <td className="p-3 text-sm text-gray-500">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                  <td className="p-3 space-x-1">
                    {ticket.status === 'Open' && (
                      <button
                        onClick={() => openAssignModal(ticket._id)}
                        className="px-2 py-1 text-xs bg-indigo-500 text-white rounded hover:bg-indigo-600"
                      >
                        Assign
                      </button>
                    )}
                    {(ticket.status === 'Assigned' || ticket.status === 'In Progress') && (
                      <button
                        onClick={() => handleStatusChange(ticket._id, 'Resolved')}
                        className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
                      >
                        Resolve
                      </button>
                    )}
                    {ticket.status === 'Resolved' && (
                      <button
                        onClick={() => handleStatusChange(ticket._id, 'Closed')}
                        className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                      >
                        Close
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !isLoading && <p className="text-gray-500">No tickets found.</p>
      )}

      {/* Simple Assign Modal */}
      {assignModalTicketId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-full">
            <h2 className="text-lg font-bold mb-4">Assign Ticket</h2>
            <p className="text-sm text-gray-500 mb-3">Enter the Staff User ID to assign this ticket:</p>
            <input
              id="staffIdInput"
              type="text"
              placeholder="Paste staff user ID"
              className="w-full border rounded px-3 py-2 mb-4 text-sm"
            />
            {staffList.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-1">Known staff:</p>
                {staffList.map(s => (
                  <button
                    key={s._id}
                    onClick={() => {
                      const input = document.getElementById('staffIdInput') as HTMLInputElement;
                      if (input) input.value = s._id;
                    }}
                    className="block text-xs text-indigo-600 hover:underline"
                  >
                    {s.name} ({s._id})
                  </button>
                ))}
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setAssignModalTicketId(null)}
                className="px-3 py-1 text-sm border rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const input = document.getElementById('staffIdInput') as HTMLInputElement;
                  if (input?.value) handleAssign(assignModalTicketId, input.value);
                }}
                className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
