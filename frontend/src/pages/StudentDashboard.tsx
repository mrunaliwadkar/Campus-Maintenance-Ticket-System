import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

interface Ticket {
  _id: string;
  title: string;
  status: string;
  priority: string;
  category: string;
  createdAt: string;
}

const StudentDashboard: React.FC = () => {
  const { user, logout } = useAuth();

  const { data: tickets, isLoading, error, refetch } = useQuery<Ticket[], Error>({
    queryKey: ['myTickets', user?.id],
    queryFn: async () => {
      const res = await api.get('/tickets', { params: { createdBy: user?.id } });
      return res.data;
    },
    enabled: !!user
  });

  useEffect(() => {
    // refetch when component mounts
    refetch();
  }, []);

  if (!user) return null; // should not happen due to ProtectedRoute

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Student Dashboard</h1>
        <div className="flex items-center space-x-4">
          <span className="font-medium">{user.name} ({user.role})</span>
          <button onClick={logout} className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300">Logout</button>
        </div>
      </header>

      <Link
        to="/tickets/create"
        className="inline-block mb-4 px-4 py-2 text-white bg-indigo-600 rounded hover:bg-indigo-700"
      >
        + Create New Ticket
      </Link>

      {isLoading && <p>Loading tickets…</p>}
      {error && <p className="text-red-600">Error loading tickets: {error.message}</p>}

      {tickets && tickets.length > 0 ? (
        <table className="w-full table-auto border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">Title</th>
              <th className="p-2 text-left">Category</th>
              <th className="p-2 text-left">Priority</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Created</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(ticket => (
              <tr key={ticket._id} className="border-t">
                <td className="p-2">{ticket.title}</td>
                <td className="p-2">{ticket.category}</td>
                <td className="p-2">{ticket.priority}</td>
                <td className="p-2">
                  <span className="px-2 py-1 text-sm font-medium bg-blue-100 rounded">{ticket.status}</span>
                </td>
                <td className="p-2">{new Date(ticket.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No tickets found. Create one above.</p>
      )}
    </div>
  );
};

export default StudentDashboard;
