import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Plus, User, Clock, MapPin, Tag } from 'lucide-react';
import { appointmentsAPI } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    patientName: '',
    specialty: '',
    hospital: '',
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '09:00',
    type: 'consultation',
    reason: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const { data } = await appointmentsAPI.getAll();
      if (data.success) {
        setAppointments(data.data);
      }
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const combinedDateTime = new Date(`${formData.appointmentDate}T${formData.appointmentTime}`);
      
      const payload = {
        ...formData,
        appointmentDate: combinedDateTime
      };
      
      const { data } = await appointmentsAPI.create(payload);
      if (data.success) {
        toast.success('Appointment scheduled successfully');
        setIsModalOpen(false);
        setFormData({
          patientName: '',
          specialty: '',
          hospital: '',
          appointmentDate: new Date().toISOString().split('T')[0],
          appointmentTime: '09:00',
          type: 'consultation',
          reason: ''
        });
        fetchAppointments();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to schedule appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeLabel = (type) => {
    return type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">Manage your upcoming and past visits</p>
        </div>
        <button 
          className="btn btn-primary btn-sm flex items-center gap-1"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={16} /> Book Appointment
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="spinner"></div>
        </div>
      ) : appointments.length === 0 ? (
        <div className="empty-state">
          <CalendarIcon className="empty-icon mx-auto" />
          <div className="empty-title">No appointments</div>
          <div className="empty-desc">You don't have any appointments scheduled.</div>
          <button 
            className="btn btn-primary mt-4"
            onClick={() => setIsModalOpen(true)}
          >
            Book Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {appointments.map(appt => (
            <div key={appt._id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <CalendarIcon size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{appt.patientName}</h3>
                    <span className="text-xs text-gray-500">{appt.specialty || 'General'}</span>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  appt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' 
                  : appt.status === 'completed' ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
                }`}>
                  {appt.status.toUpperCase()}
                </span>
              </div>
              
              <div className="grid grid-cols-1 gap-2 mt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-gray-400" />
                  <span>
                    {new Date(appt.appointmentDate).toLocaleDateString()} at {new Date(appt.appointmentDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
                {appt.hospital && (
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-gray-400" />
                    <span>{appt.hospital}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Tag size={14} className="text-gray-400" />
                  <span>{getTypeLabel(appt.type)}</span>
                </div>
              </div>
              
              {appt.reason && (
                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 line-clamp-2">
                  <span className="font-semibold mr-1">Reason:</span>{appt.reason}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title="Book Appointment"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Doctor / Patient Name</label>
            <input 
              type="text" 
              className="form-input" 
              name="patientName"
              value={formData.patientName}
              onChange={handleInputChange}
              placeholder="e.g., Dr. Smith or Patient Jane"
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Specialty (optional)</label>
              <input 
                type="text" 
                className="form-input" 
                name="specialty"
                value={formData.specialty}
                onChange={handleInputChange}
                placeholder="e.g., Cardiology"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Hospital/Clinic (optional)</label>
              <input 
                type="text" 
                className="form-input" 
                name="hospital"
                value={formData.hospital}
                onChange={handleInputChange}
                placeholder="e.g., City Med"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input 
                type="date" 
                className="form-input" 
                name="appointmentDate"
                value={formData.appointmentDate}
                onChange={handleInputChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Time</label>
              <input 
                type="time" 
                className="form-input" 
                name="appointmentTime"
                value={formData.appointmentTime}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Appointment Type</label>
            <select 
              className="form-input"
              name="type"
              value={formData.type}
              onChange={handleInputChange}
            >
              <option value="consultation">Consultation</option>
              <option value="follow-up">Follow-up</option>
              <option value="routine">Routine Checkup</option>
              <option value="lab">Lab Test</option>
              <option value="emergency">Emergency</option>
              <option value="surgery">Surgery</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Reason for Visit (optional)</label>
            <textarea 
              className="form-input min-h-[80px] resize-y" 
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              placeholder="Briefly describe the symptoms or reason..."
            ></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              className="btn btn-outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Scheduling...' : 'Book Appointment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Appointments;
