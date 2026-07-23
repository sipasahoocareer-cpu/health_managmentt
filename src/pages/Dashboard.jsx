import { useState, useEffect } from 'react';
import { appointmentsAPI } from '../api';
import { Users, Calendar as CalendarIcon, Video, CheckCircle, XCircle, FileText, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import PrescriptionModal from '../components/PrescriptionModal';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';

const Dashboard = () => {
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const apptsRes = await appointmentsAPI.getToday();
      setTodayAppointments(apptsRes.data.data || []);
    } catch (error) {
      console.error('Failed to load dashboard data', error);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Socket.IO for real-time notifications
    const socket = io(SOCKET_URL);
    socket.on('new_appointment', (appointment) => {
      toast.success(`New appointment booked by ${appointment.patientName}!`, { duration: 5000, icon: '🛎️' });
      fetchDashboardData();
    });

    return () => socket.disconnect();
  }, []);

  // Time-based reminders interval (runs every minute)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      todayAppointments.forEach(appt => {
        if (appt.status !== 'scheduled' || appt.reminderSent) return;
        
        const apptTime = new Date(appt.appointmentDate);
        const diffMs = apptTime - now;
        const diffMins = Math.floor(diffMs / 60000);
        
        // If appointment is within 5 minutes, remind doctor
        if (diffMins >= 0 && diffMins <= 5) {
          toast(`Reminder: Consultation with ${appt.patientName} starts in ${diffMins} minutes!`, {
            icon: '⏰',
            duration: 10000,
          });
          // Mark as reminded so it doesn't spam (in-memory only to avoid too many API calls, or update backend)
          appt.reminderSent = true;
        }
      });
    };

    const intervalId = setInterval(checkReminders, 60000); // Check every minute
    
    // Check immediately on load too
    if (todayAppointments.length > 0) {
      checkReminders();
    }

    return () => clearInterval(intervalId);
  }, [todayAppointments]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await appointmentsAPI.update(id, { status: 'cancelled' });
      toast.success('Appointment cancelled');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to cancel appointment');
    }
  };

  const handlePrescribe = async (id, text) => {
    try {
      await appointmentsAPI.update(id, { prescriptionText: text, prescriptionGenerated: true });
      toast.success('Prescription saved successfully');
      setSelectedAppointment(null);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to save prescription');
    }
  };

  if (loading) return <div className="flex justify-center mt-8"><div className="spinner"></div></div>;

  const completed = todayAppointments.filter(a => a.status === 'completed').length;
  const pending = todayAppointments.filter(a => a.status === 'scheduled').length;
  const nextAppointment = todayAppointments.find(a => a.status === 'scheduled' && new Date(a.appointmentDate) >= new Date());

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="page-title">Doctor Dashboard</h1>
          <p className="page-subtitle">Manage your consultations for today</p>
        </div>
      </div>

      <div className="stats-grid mb-8">
        <div className="metric-card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
          <div className="metric-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="metric-title" style={{ color: 'var(--text-muted)' }}>Total Patients Today</div>
            <div className="metric-icon" style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', padding: '0.5rem', borderRadius: '50%' }}><Users size={20} /></div>
          </div>
          <div className="metric-value" style={{ fontSize: '2rem', fontWeight: 700, margin: '0.5rem 0' }}>{todayAppointments.length}</div>
        </div>
        
        <div className="metric-card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
          <div className="metric-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="metric-title" style={{ color: 'var(--text-muted)' }}>Visited Patients</div>
            <div className="metric-icon" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--success)', padding: '0.5rem', borderRadius: '50%' }}><CheckCircle size={20} /></div>
          </div>
          <div className="metric-value" style={{ fontSize: '2rem', fontWeight: 700, margin: '0.5rem 0' }}>{completed}</div>
        </div>

        <div className="metric-card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
          <div className="metric-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="metric-title" style={{ color: 'var(--text-muted)' }}>Pending Consultations</div>
            <div className="metric-icon" style={{ background: 'rgba(234,179,8,0.1)', color: 'var(--warning)', padding: '0.5rem', borderRadius: '50%' }}><CalendarIcon size={20} /></div>
          </div>
          <div className="metric-value" style={{ fontSize: '2rem', fontWeight: 700, margin: '0.5rem 0' }}>{pending}</div>
        </div>
      </div>

      {nextAppointment && (
        <div className="mb-8 p-6 rounded-xl border" style={{ background: 'var(--bg-card)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-xl)' }}>
          <div className="flex items-center justify-between" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="text-sm font-semibold text-primary mb-1" style={{ color: 'var(--primary)' }}>Next Appointment to Attend</div>
              <div className="text-2xl font-bold mb-2">Patient: {nextAppointment.patientName}</div>
              <div className="text-muted flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CalendarIcon size={16} /> {new Date(nextAppointment.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            {nextAppointment.meetingLink ? (
              <a href={nextAppointment.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary btn-lg flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                <Video size={20} /> Join Meeting
              </a>
            ) : (
              <button className="btn btn-outline" style={{ border: '1px solid var(--border)' }} disabled>No Link Provided</button>
            )}
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="section-title mb-4">Today's Schedule</h3>
        
        {(!todayAppointments || todayAppointments.length === 0) ? (
          <div className="empty-state">
            <Users className="empty-icon mx-auto" />
            <div className="empty-title">No appointments today</div>
            <div className="empty-desc">You have no scheduled consultations for today.</div>
          </div>
        ) : (
          <div className="flex-col gap-3" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {todayAppointments.map((appt) => (
              <div key={appt._id} className="p-4 bg-surface border border-muted rounded-md flex items-center justify-between hover:bg-elevated transition-colors" style={{background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '1rem', border: '1px solid var(--border)'}}>
                <div className="flex items-center gap-4" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="w-10 h-10 rounded-full bg-primary-glow flex items-center justify-center font-bold text-lg" style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.15)', color: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {appt.patientName?.charAt(0) || 'P'}
                  </div>
                  <div>
                    <div className="font-semibold">{appt.patientName}</div>
                    <div className="text-sm text-muted">
                      {new Date(appt.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {appt.reason || 'General Consultation'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className={`badge ${appt.status === 'scheduled' ? 'badge-primary' : appt.status === 'completed' ? 'badge-success' : 'badge-danger'}`} style={{ padding: '0.25rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', background: appt.status === 'scheduled' ? 'rgba(99,102,241,0.2)' : appt.status === 'completed' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)', color: appt.status === 'scheduled' ? 'var(--primary)' : appt.status === 'completed' ? 'var(--success)' : 'var(--danger)' }}>
                    {appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                  </span>
                  
                  {appt.status === 'scheduled' && (
                    <>
                      {appt.meetingLink ? (
                        <a href={appt.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm flex items-center gap-1" style={{ display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}>
                          <Video size={14} /> Join
                        </a>
                      ) : null}
                      <button onClick={() => setSelectedAppointment(appt)} className="btn btn-outline btn-sm flex items-center gap-1" style={{ display: 'flex', alignItems: 'center', gap: '4px', border: '1px solid var(--border)' }}>
                        <FileText size={14} /> Prescribe
                      </button>
                      <button onClick={() => handleCancel(appt._id)} className="btn btn-ghost btn-sm text-danger" style={{ color: 'var(--danger)', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                        <XCircle size={18} />
                      </button>
                    </>
                  )}
                  {appt.status === 'completed' && (
                    <button onClick={() => setSelectedAppointment(appt)} className="btn btn-ghost btn-sm text-primary" style={{ color: 'var(--primary)', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                      <FileText size={14} /> View Rx
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedAppointment && (
        <PrescriptionModal 
          appointment={selectedAppointment}
          onClose={() => setSelectedAppointment(null)}
          onSubmit={handlePrescribe}
        />
      )}
    </div>
  );
};

export default Dashboard;
