import { useState, useEffect } from 'react';
import { Dumbbell, Plus, Activity, Clock, Flame, Calendar as CalendarIcon } from 'lucide-react';
import { exerciseAPI } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const Exercise = () => {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    exerciseName: '',
    category: 'other',
    duration: '',
    intensity: 'moderate',
    caloriesBurned: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    try {
      setLoading(true);
      const { data } = await exerciseAPI.getAll();
      if (data.success) {
        setExercises(data.data);
      }
    } catch (error) {
      toast.error('Failed to load exercises');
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
        date: new Date(),
        duration: Number(formData.duration),
        caloriesBurned: formData.caloriesBurned ? Number(formData.caloriesBurned) : 0
      };
      const { data } = await exerciseAPI.create(payload);
      if (data.success) {
        toast.success('Workout logged successfully');
        setIsModalOpen(false);
        setFormData({
          exerciseName: '',
          category: 'other',
          duration: '',
          intensity: 'moderate',
          caloriesBurned: '',
          notes: ''
        });
        fetchExercises();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to log workout');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Exercise Log</h1>
          <p className="page-subtitle">Track your workouts and activity</p>
        </div>
        <button 
          className="btn btn-primary btn-sm flex items-center gap-1"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={16} /> Log Workout
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="spinner"></div>
        </div>
      ) : exercises.length === 0 ? (
        <div className="empty-state">
          <Dumbbell className="empty-icon mx-auto" />
          <div className="empty-title">No workouts logged</div>
          <div className="empty-desc">Log your first workout to see stats.</div>
          <button 
            className="btn btn-primary mt-4"
            onClick={() => setIsModalOpen(true)}
          >
            Log Workout Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {exercises.map(workout => (
            <div key={workout._id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <Dumbbell size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{workout.exerciseName}</h3>
                    <span className="text-xs text-gray-500 capitalize">{workout.category}</span>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  workout.intensity === 'high' || workout.intensity === 'very_high' 
                    ? 'bg-red-100 text-red-700' 
                    : workout.intensity === 'moderate' 
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-green-100 text-green-700'
                }`}>
                  {workout.intensity}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Clock size={14} className="text-gray-400" />
                  <span>{workout.duration} min</span>
                </div>
                <div className="flex items-center gap-1">
                  <Flame size={14} className="text-orange-400" />
                  <span>{workout.caloriesBurned} kcal</span>
                </div>
                <div className="flex items-center gap-1 col-span-2">
                  <CalendarIcon size={14} className="text-gray-400" />
                  <span>{new Date(workout.date).toLocaleDateString()} at {new Date(workout.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              </div>
              
              {workout.notes && (
                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 line-clamp-2">
                  {workout.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title="Log Workout"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Exercise Name</label>
            <input 
              type="text" 
              className="form-input" 
              name="exerciseName"
              value={formData.exerciseName}
              onChange={handleInputChange}
              placeholder="e.g., Morning Run, Weightlifting"
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select 
                className="form-input"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
              >
                <option value="cardio">Cardio</option>
                <option value="strength">Strength</option>
                <option value="flexibility">Flexibility</option>
                <option value="sports">Sports</option>
                <option value="yoga">Yoga</option>
                <option value="hiit">HIIT</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Intensity</label>
              <select 
                className="form-input"
                name="intensity"
                value={formData.intensity}
                onChange={handleInputChange}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="very_high">Very High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Duration (minutes)</label>
              <input 
                type="number" 
                className="form-input" 
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                min="1"
                required 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Calories Burned (optional)</label>
              <input 
                type="number" 
                className="form-input" 
                name="caloriesBurned"
                value={formData.caloriesBurned}
                onChange={handleInputChange}
                min="0"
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
              placeholder="How did it feel?"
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
              {isSubmitting ? 'Saving...' : 'Save Workout'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Exercise;
