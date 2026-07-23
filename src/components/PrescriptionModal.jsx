import { useState, useEffect } from 'react';
import { X, FileText, Send } from 'lucide-react';

const PrescriptionModal = ({ appointment, onClose, onSubmit }) => {
  const [prescriptionText, setPrescriptionText] = useState('');

  useEffect(() => {
    if (appointment?.prescriptionText) {
      setPrescriptionText(appointment.prescriptionText);
    }
  }, [appointment]);

  if (!appointment) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(appointment._id, prescriptionText);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div className="bg-card w-full max-w-lg rounded-xl shadow-2xl flex flex-col" style={{ background: 'var(--bg-card)', width: '100%', maxWidth: '32rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)', display: 'flex', flexDirection: 'column', border: '1px solid var(--border)' }}>
        
        <div className="flex items-center justify-between p-4 border-b border-muted" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 font-semibold">
            <FileText size={18} className="text-primary" style={{ color: 'var(--primary)' }} />
            Prescription for {appointment.patientName}
          </div>
          <button onClick={onClose} className="btn-ghost p-1 rounded-md text-muted hover:text-white" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 flex-1 flex flex-col gap-4" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
          <div className="text-sm text-muted mb-2">
            Write down the medications, dosages, and notes for the patient.
          </div>
          <textarea
            className="form-input flex-1 min-h-[200px] resize-none"
            style={{ width: '100%', minHeight: '200px', padding: '1rem', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontFamily: 'monospace' }}
            placeholder="Rx:&#10;1. Paracetamol 500mg (1-0-1) x 5 Days&#10;2. Vitamin C (1-0-0) x 10 Days&#10;&#10;Notes: Drink plenty of water."
            value={prescriptionText}
            onChange={(e) => setPrescriptionText(e.target.value)}
            required
          />
          <div className="flex justify-end gap-3 mt-2" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-outline" style={{ background: 'transparent', border: '1px solid var(--border)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)' }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex items-center gap-2" style={{ background: 'var(--primary)', border: 'none', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', color: 'var(--primary-content)', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <Send size={16} /> {appointment.prescriptionGenerated ? 'Update' : 'Generate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrescriptionModal;
