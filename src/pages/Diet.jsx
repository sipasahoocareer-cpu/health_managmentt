import { useState, useEffect } from 'react';
import { Utensils, Plus, Droplets, Calendar as CalendarIcon } from 'lucide-react';
import { dietAPI } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const Diet = () => {
  const [dietLogs, setDietLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    mealType: 'lunch',
    foodName: '',
    calories: '',
    waterIntake: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchDietLogs();
  }, []);

  const fetchDietLogs = async () => {
    try {
      setLoading(true);
      const { data } = await dietAPI.getAll();
      if (data.success) {
        setDietLogs(data.data);
      }
    } catch (error) {
      toast.error('Failed to load diet logs');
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
        date: new Date(),
        mealType: formData.mealType,
        items: formData.foodName ? [{
          name: formData.foodName,
          calories: formData.calories ? Number(formData.calories) : 0
        }] : [],
        waterIntake: formData.waterIntake ? Number(formData.waterIntake) : 0,
        notes: formData.notes
      };
      const { data } = await dietAPI.create(payload);
      if (data.success) {
        toast.success('Meal logged successfully');
        setIsModalOpen(false);
        setFormData({
          mealType: 'lunch',
          foodName: '',
          calories: '',
          waterIntake: '',
          notes: ''
        });
        fetchDietLogs();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to log meal');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Diet & Nutrition</h1>
          <p className="page-subtitle">Log your meals and water intake</p>
        </div>
        <button 
          className="btn btn-primary btn-sm flex items-center gap-1"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={16} /> Log Meal
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="spinner"></div>
        </div>
      ) : dietLogs.length === 0 ? (
        <div className="empty-state">
          <Utensils className="empty-icon mx-auto" />
          <div className="empty-title">No meals logged today</div>
          <div className="empty-desc">Track what you eat to stay on top of your nutrition.</div>
          <button 
            className="btn btn-primary mt-4"
            onClick={() => setIsModalOpen(true)}
          >
            Log Meal Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dietLogs.map(log => (
            <div key={log._id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <Utensils size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 capitalize">{log.mealType.replace('_', ' ')}</h3>
                    <span className="text-xs text-gray-500">
                      {log.items && log.items.length > 0 ? log.items[0].name : 'Water or Notes only'}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-gray-100 rounded-full text-gray-700">
                  {log.totalCalories} kcal
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Droplets size={14} className="text-blue-400" />
                  <span>{log.waterIntake} ml</span>
                </div>
                <div className="flex items-center gap-1 col-span-2">
                  <CalendarIcon size={14} className="text-gray-400" />
                  <span>{new Date(log.date).toLocaleDateString()}</span>
                </div>
              </div>
              
              {log.notes && (
                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 line-clamp-2">
                  {log.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title="Log Meal & Water"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Meal Type</label>
            <select 
              className="form-input"
              name="mealType"
              value={formData.mealType}
              onChange={handleInputChange}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
              <option value="pre_workout">Pre Workout</option>
              <option value="post_workout">Post Workout</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Food Description</label>
            <input 
              type="text" 
              className="form-input" 
              name="foodName"
              value={formData.foodName}
              onChange={handleInputChange}
              placeholder="e.g., Grilled Chicken Salad"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Calories</label>
              <input 
                type="number" 
                className="form-input" 
                name="calories"
                value={formData.calories}
                onChange={handleInputChange}
                min="0"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Water Intake (ml)</label>
              <input 
                type="number" 
                className="form-input" 
                name="waterIntake"
                value={formData.waterIntake}
                onChange={handleInputChange}
                min="0"
                placeholder="e.g., 500"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes (optional)</label>
            <textarea 
              className="form-input min-h-[80px] resize-y" 
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Any additional details"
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
              {isSubmitting ? 'Saving...' : 'Save Log'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Diet;
