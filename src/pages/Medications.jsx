import { useState, useEffect } from 'react';
import { Pill, Plus, Clock, User, AlertCircle, RefreshCw } from 'lucide-react';
import { medicationsAPI } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const Medications = () => {
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    frequency: 'once_daily',
    startDate: new Date().toISOString().split('T')[0],
    prescribedBy: '',
    purpose: '',
    stock: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    try {
      setLoading(true);
      const { data } = await medicationsAPI.getAll();
      if (data.success) {
        setMedications(data.data);
      }
    } catch (error) {
      toast.error('Failed to load medications');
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
      const payload = {
        ...formData,
        startDate: new Date(formData.startDate),
        stock: formData.stock ? Number(formData.stock) : 0
      };
      const { data } = await medicationsAPI.create(payload);
      if (data.success) {
        toast.success('Medication added successfully');
        setIsModalOpen(false);
        setFormData({
          name: '',
          dosage: '',
          frequency: 'once_daily',
          startDate: new Date().toISOString().split('T')[0],
          prescribedBy: '',
          purpose: '',
          stock: ''
        });
        fetchMedications();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add medication');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFrequencyLabel = (freq) => {
    return freq.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Medications</h1>
          <p className="page-subtitle">Track your prescriptions and reminders</p>
        </div>
        <button 
          className="btn btn-primary btn-sm flex items-center gap-1"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={16} /> Add Medication
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="spinner"></div>
        </div>
      ) : medications.length === 0 ? (
        <div className="empty-state">
          <Pill className="empty-icon mx-auto" />
          <div className="empty-title">No medications</div>
          <div className="empty-desc">You haven't added any medications yet.</div>
          <button 
            className="btn btn-primary mt-4"
            onClick={() => setIsModalOpen(true)}
          >
            Add Medication Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {medications.map(med => (
            <div key={med._id} className="card p-4 hover:shadow-md transition-shadow relative overflow-hidden">
              {!med.isActive && (
                <div className="absolute top-0 right-0 bg-gray-200 text-gray-500 text-[10px] uppercase font-bold px-2 py-1 rounded-bl-lg z-10">
                  Inactive
                </div>
              )}
              
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${med.isActive ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-400'}`}>
                    <Pill size={20} />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${med.isActive ? 'text-gray-800' : 'text-gray-500'}`}>{med.name}</h3>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                      {med.dosage}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-2 mt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-gray-400" />
                  <span>{getFrequencyLabel(med.frequency)}</span>
                </div>
                {med.purpose && (
                  <div className="flex items-center gap-2">
                    <AlertCircle size={14} className="text-gray-400" />
                    <span>{med.purpose}</span>
                  </div>
                )}
                {med.prescribedBy && (
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-gray-400" />
                    <span>Dr. {med.prescribedBy}</span>
                  </div>
                )}
                {med.stock > 0 && (
                  <div className="flex items-center gap-2">
                    <RefreshCw size={14} className={med.stock < 10 ? 'text-orange-500' : 'text-green-500'} />
                    <span className={med.stock < 10 ? 'text-orange-600 font-medium' : ''}>
                      {med.stock} pills remaining
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title="Add Medication"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Medication Name</label>
              <input 
                type="text" 
                className="form-input" 
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Amoxicillin"
                required 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Dosage</label>
              <input 
                type="text" 
                className="form-input" 
                name="dosage"
                value={formData.dosage}
                onChange={handleInputChange}
                placeholder="e.g., 500mg"
                required 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Frequency</label>
              <select 
                className="form-input"
                name="frequency"
                value={formData.frequency}
                onChange={handleInputChange}
              >
                <option value="once_daily">Once Daily</option>
                <option value="twice_daily">Twice Daily</option>
                <option value="three_times_daily">Three Times Daily</option>
                <option value="four_times_daily">Four Times Daily</option>
                <option value="weekly">Weekly</option>
                <option value="as_needed">As Needed</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input 
                type="date" 
                className="form-input" 
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Prescribed By (optional)</label>
              <input 
                type="text" 
                className="form-input" 
                name="prescribedBy"
                value={formData.prescribedBy}
                onChange={handleInputChange}
                placeholder="e.g., Dr. Smith"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Current Stock (optional)</label>
              <input 
                type="number" 
                className="form-input" 
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                placeholder="Number of pills"
                min="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Purpose (optional)</label>
            <input 
              type="text" 
              className="form-input" 
              name="purpose"
              value={formData.purpose}
              onChange={handleInputChange}
              placeholder="e.g., Blood pressure"
            />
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
              {isSubmitting ? 'Saving...' : 'Add Medication'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Medications;
