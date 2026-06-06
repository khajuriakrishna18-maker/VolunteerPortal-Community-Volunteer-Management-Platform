import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();


  return (
    <div className="flex justify-between items-center px-6 py-3 bg-white border-b">
      <div className="font-bold text-lg text-emerald-600">PulseUp</div>
      <div className="flex gap-4 items-center">

        <button 
          onClick={() => navigate('/admin/verification')}
          className="bg-emerald-600 text-white px-3 py-1 rounded font-medium hover:bg-emerald-700 transition"
        >
          Review Verifications
        </button>
        <button className="border px-3 py-1 rounded">Logout</button>
      </div>
    </div>
  )
}
