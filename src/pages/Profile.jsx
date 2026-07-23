import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, User, Phone, Droplet } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bloodGroup: user?.bloodGroup || '',
    height: user?.height || ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUser({ ...user, ...formData });
    toast.success('Profile updated successfully');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Profile Settings</h1>
          <p className="page-subtitle">Manage your personal information</p>
        </div>
      </div>

      <div className="card max-w-2xl">
        <form onSubmit={handleSubmit}>
          <div className="form-grid-2 mb-4">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" name="name" className="form-input" value={formData.name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Email (Cannot be changed)</label>
              <input type="email" className="form-input" value={user?.email} disabled />
            </div>
          </div>

          <div className="form-grid-2 mb-4">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="text" name="phone" className="form-input" value={formData.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select name="bloodGroup" className="form-select" value={formData.bloodGroup} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="A+">A+</option>
                <option value="O+">O+</option>
                <option value="B+">B+</option>
                <option value="AB+">AB+</option>
              </select>
            </div>
          </div>

          <div className="form-group mb-6">
            <label className="form-label">Height (cm)</label>
            <input type="number" name="height" className="form-input" value={formData.height} onChange={handleChange} />
          </div>

          <button type="submit" className="btn btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
