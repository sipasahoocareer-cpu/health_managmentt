import { useState, useEffect } from 'react';
import { Activity, Plus, Heart, Scale, Droplets, Thermometer, Wind } from 'lucide-react';
import { metricsAPI } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const Metrics = () => {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    type: 'weight',
    value: '',
    systolic: '',
    diastolic: '',
    unit: 'kg',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const { data } = await metricsAPI.getAll();
      if (data.success) {
        setMetrics(data.data);
      }
    } catch (error) {
      toast.error('Failed to load health metrics');
    } finally {
      setLoading(false);
    }
  };

  const handleTypeChange = (e) => {
    const type = e.target.value;
    let unit = 'kg';
    if (type === 'blood_pressure') unit = 'mmHg';
    else if (type === 'heart_rate') unit = 'bpm';
    else if (type === 'glucose') unit = 'mg/dL';
    else if (type === 'spo2') unit = '%';
    else if (type === 'temperature') unit = '°C';
    else if (type === 'bmi') unit = 'kg/m²';
    
    setFormData(prev => ({ ...prev, type, unit }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      
      let payload = {
        type: formData.type,
        unit: formData.unit,
        notes: formData.notes,
        recordedAt: new Date()
      };

      if (formData.type === 'blood_pressure') {
        payload.systolic = Number(formData.systolic);
        payload.diastolic = Number(formData.diastolic);
        payload.value = payload.systolic; // Dummy value for required field
      } else {
        payload.value = Number(formData.value);
      }

      const { data } = await metricsAPI.create(payload);
      if (data.success) {
        toast.success('Metric logged successfully');
        setIsModalOpen(false);
        setFormData({
          type: 'weight',
          value: '',
          systolic: '',
          diastolic: '',
          unit: 'kg',
          notes: ''
        });
        fetchMetrics();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to log metric');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMetricIcon = (type) => {
    switch (type) {
      case 'heart_rate':
      case 'blood_pressure': return <Heart size={20} className="text-red-500" />;
      case 'weight':
      case 'bmi': return <Scale size={20} className="text-blue-500" />;
      case 'glucose': return <Droplets size={20} className="text-cyan-500" />;
      case 'temperature': return <Thermometer size={20} className="text-orange-500" />;
      case 'spo2': return <Wind size={20} className="text-green-500" />;
      default: return <Activity size={20} className="text-primary" />;
    }
  };

  const formatTypeLabel = (type) => {
    if (type === 'spo2') return 'SpO2';
    if (type === 'bmi') return 'BMI';
    return type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Health Metrics</h1>
          <p className="page-subtitle">Track your vitals over time</p>
        </div>
        <button 
          className="btn btn-primary btn-sm flex items-center gap-1"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={16} /> Log Metric
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="spinner"></div>
        </div>
      ) : metrics.length === 0 ? (
        <div className="empty-state">
          <Activity className="empty-icon mx-auto" />
          <div className="empty-title">No metrics recorded</div>
          <div className="empty-desc">Start logging your vitals to see trends.</div>
          <button 
            className="btn btn-primary mt-4"
            onClick={() => setIsModalOpen(true)}
          >
            Log Metric Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map(metric => (
            <div key={metric._id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gray-50 border border-gray-100">
                    {getMetricIcon(metric.type)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{formatTypeLabel(metric.type)}</h3>
                  </div>
                </div>
              </div>
              
              <div className="mt-2">
                <span className="text-2xl font-bold text-gray-900">
                  {metric.type === 'blood_pressure' 
                    ? `${metric.systolic}/${metric.diastolic}` 
                    : metric.value}
                </span>
                <span className="text-gray-500 ml-1 text-sm">{metric.unit}</span>
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500 flex justify-between">
                <span>{new Date(metric.recordedAt).toLocaleDateString()}</span>
                <span>{new Date(metric.recordedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title="Log Health Metric"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Metric Type</label>
            <select 
              className="form-input"
              name="type"
              value={formData.type}
              onChange={handleTypeChange}
            >
              <option value="weight">Weight</option>
              <option value="blood_pressure">Blood Pressure</option>
              <option value="heart_rate">Heart Rate</option>
              <option value="glucose">Blood Glucose</option>
              <option value="spo2">Blood Oxygen (SpO2)</option>
              <option value="temperature">Body Temperature</option>
              <option value="bmi">BMI</option>
            </select>
          </div>

          {formData.type === 'blood_pressure' ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Systolic</label>
                <input 
                  type="number" 
                  className="form-input" 
                  name="systolic"
                  value={formData.systolic}
                  onChange={handleInputChange}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Diastolic</label>
                <input 
                  type="number" 
                  className="form-input" 
                  name="diastolic"
                  value={formData.diastolic}
                  onChange={handleInputChange}
                  required 
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Value</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="form-input" 
                  name="value"
                  value={formData.value}
                  onChange={handleInputChange}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <input 
                  type="text" 
                  className="form-input bg-gray-50" 
                  name="unit"
                  value={formData.unit}
                  readOnly
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Notes (optional)</label>
            <input 
              type="text" 
              className="form-input" 
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="e.g., After workout, Fasting"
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
              {isSubmitting ? 'Saving...' : 'Log Metric'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Metrics;
