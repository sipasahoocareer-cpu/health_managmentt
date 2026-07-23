import { useState } from 'react';
import { appointmentsAPI } from '../api';
import { Calendar, User, AlignLeft, CheckCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';

const BookingPage = () => {
  const [formData, setFormData] = useState({
    patientName: '',
    appointmentDate: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await appointmentsAPI.create(formData);
      setSuccess(true);
      toast.success('Appointment booked successfully!');
    } catch (error) {
      toast.error('Failed to book appointment.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (success) {
    return (
      <div className="auth-page" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        <div className="auth-bg-glow"></div>
        <div className="auth-card text-center flex flex-col items-center" onClick={(e) => e.stopPropagation()} style={{ cursor: 'default' }}>
          <CheckCircle size={64} className="text-success mb-4 mx-auto" style={{ color: 'var(--success)', margin: '0 auto 1rem' }} />
          <h1 className="auth-title">Booking Confirmed!</h1>
          <p className="auth-subtitle mb-6">Your appointment has been successfully scheduled. The doctor has been notified.</p>
          <button onClick={() => { setSuccess(false); setFormData({ patientName: '', appointmentDate: '', reason: '' }); }} className="btn btn-outline" style={{ border: '1px solid var(--border)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)' }}>
            Book Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
      <div className="auth-bg-glow"></div>
      <div className="auth-card" onClick={(e) => e.stopPropagation()} style={{ cursor: 'default' }}>
        
        <Link to="/" className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        
        <div className="text-center mb-8">
          <h1 className="auth-title">Book a Consultation</h1>
          <p className="auth-subtitle">Schedule your visit with the doctor</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group relative mb-4">
            <label className="form-label">Full Name</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                name="patientName"
                className="form-input" 
                style={{ paddingLeft: '2.5rem' }}
                value={formData.patientName}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </div>
          </div>

          <div className="form-group relative mb-4">
            <label className="form-label">Date and Time</label>
            <div className="relative">
              <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="datetime-local" 
                name="appointmentDate"
                className="form-input" 
                style={{ paddingLeft: '2.5rem' }}
                value={formData.appointmentDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group relative mb-6">
            <label className="form-label">Reason for Visit</label>
            <div className="relative">
              <AlignLeft size={18} className="absolute left-3 top-4 text-muted" style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
              <textarea 
                name="reason"
                className="form-input resize-none" 
                style={{ paddingLeft: '2.5rem', minHeight: '100px' }}
                value={formData.reason}
                onChange={handleChange}
                placeholder="General checkup..."
              ></textarea>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? <div className="spinner"></div> : 'Confirm Booking'}
          </button>
        </form>
        
        <div className="auth-footer text-center mt-6">
          Are you the doctor? <Link to="/login" className="auth-link">Login here</Link>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
