import { useState, useEffect } from 'react';
import { FileText, Plus, Calendar as CalendarIcon, User, Building, FilePlus } from 'lucide-react';
import { recordsAPI } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const Records = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    type: 'lab_report',
    date: new Date().toISOString().split('T')[0],
    doctor: '',
    hospital: '',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const { data } = await recordsAPI.getAll();
      if (data.success) {
        setRecords(data.data);
      }
    } catch (error) {
      toast.error('Failed to load medical records');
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
        date: new Date(formData.date)
      };
      const { data } = await recordsAPI.create(payload);
      if (data.success) {
        toast.success('Record added successfully');
        setIsModalOpen(false);
        setFormData({
          title: '',
          type: 'lab_report',
          date: new Date().toISOString().split('T')[0],
          doctor: '',
          hospital: '',
          description: ''
        });
        fetchRecords();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeLabel = (type) => {
    return type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Medical Records</h1>
          <p className="page-subtitle">Manage your lab reports and documents</p>
        </div>
        <button 
          className="btn btn-primary btn-sm flex items-center gap-1"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={16} /> Add Record
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="spinner"></div>
        </div>
      ) : records.length === 0 ? (
        <div className="empty-state">
          <FileText className="empty-icon mx-auto" />
          <div className="empty-title">No records added</div>
          <div className="empty-desc">Upload or log your first medical record.</div>
          <button 
            className="btn btn-primary mt-4"
            onClick={() => setIsModalOpen(true)}
          >
            Add Record Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {records.map(record => (
            <div key={record._id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{record.title}</h3>
                    <span className="text-xs text-gray-500">{getTypeLabel(record.type)}</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-2 mt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CalendarIcon size={14} className="text-gray-400" />
                  <span>{new Date(record.date).toLocaleDateString()}</span>
                </div>
                {record.doctor && (
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-gray-400" />
                    <span>Dr. {record.doctor}</span>
                  </div>
                )}
                {record.hospital && (
                  <div className="flex items-center gap-2">
                    <Building size={14} className="text-gray-400" />
                    <span>{record.hospital}</span>
                  </div>
                )}
              </div>
              
              {record.description && (
                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 line-clamp-2">
                  {record.description}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title="Add Medical Record"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Title</label>
            <input 
              type="text" 
              className="form-input" 
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Blood Test Results, Annual Checkup"
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Record Type</label>
              <select 
                className="form-input"
                name="type"
                value={formData.type}
                onChange={handleInputChange}
              >
                <option value="lab_report">Lab Report</option>
                <option value="prescription">Prescription</option>
                <option value="imaging">Imaging</option>
                <option value="discharge_summary">Discharge Summary</option>
                <option value="vaccination">Vaccination</option>
                <option value="insurance">Insurance</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Date</label>
              <input 
                type="date" 
                className="form-input" 
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Doctor (optional)</label>
              <input 
                type="text" 
                className="form-input" 
                name="doctor"
                value={formData.doctor}
                onChange={handleInputChange}
                placeholder="e.g., Smith"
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
                placeholder="e.g., City Gen"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description / Notes (optional)</label>
            <textarea 
              className="form-input min-h-[80px] resize-y" 
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Any details about this record..."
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
              {isSubmitting ? 'Saving...' : 'Add Record'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Records;
