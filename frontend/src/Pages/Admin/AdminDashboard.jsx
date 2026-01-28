import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../../Style/Dashboard.css'
import toast from 'react-hot-toast'
import { adminAPI } from '../../utils/api'

const statusColors = {
  pending: '#f59e0b',
  confirmed: '#10b981',
  cancelled: '#ef4444',
  completed: '#0ea5e9',
}

const todayISO = () => new Date().toISOString().split('T')[0]

function AdminDashboard() {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [users, setUsers] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('appointments')
  const [showReportForm, setShowReportForm] = useState(false)
  const [editingReportId, setEditingReportId] = useState(null)
  const [savingReport, setSavingReport] = useState(false)
  const [newReport, setNewReport] = useState({
    userId: '',
    patientName: '',
    department: '',
    findings: '',
    prescription: '',
    visitDate: todayISO(),
    appointmentId: '',
  })

  const pendingAppointments = useMemo(
    () => appointments.filter((a) => (a.status || 'pending') === 'pending'),
    [appointments]
  )
  const confirmedAppointments = useMemo(
    () => appointments.filter((a) => ['confirmed', 'completed'].includes(a.status)),
    [appointments]
  )

  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    if (!token || user.role !== 'admin') {
      toast.error('Admin access only')
      navigate('/login')
      return
    }

    const load = async () => {
      try {
        setLoading(true)
        const [apptRes, userRes, reportRes] = await Promise.all([
          adminAPI.getAppointments(),
          adminAPI.getUsers(),
          adminAPI.getReports(),
        ])

        setAppointments(apptRes.data || [])
        setUsers(userRes.data || [])
        setReports(reportRes.data || [])
      } catch (err) {
        toast.error(err.message || 'Failed to load admin data')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [navigate])

  const handleConfirm = async (id) => {
    try {
      const res = await adminAPI.confirmAppointment(id)
      const updated = res.data
      setAppointments((prev) => prev.map((a) => (a._id === updated._id ? updated : a)))
      toast.success('Appointment confirmed')
    } catch (err) {
      toast.error(err.message || 'Unable to confirm')
    }
  }

  const handleDeleteAppointment = async (id) => {
    if (!window.confirm('Delete this appointment?')) return
    try {
      await adminAPI.deleteAppointment(id)
      setAppointments((prev) => prev.filter((a) => a._id !== parseInt(id) && a._id !== id))
      toast.success('Appointment deleted')
    } catch (err) {
      toast.error(err.message || 'Unable to delete appointment')
    }
  }

  const resetReportForm = () => {
    setNewReport({
      userId: '',
      patientName: '',
      department: '',
      findings: '',
      prescription: '',
      visitDate: todayISO(),
      appointmentId: '',
    })
    setEditingReportId(null)
  }

  const handleSaveReport = async (e) => {
    e.preventDefault()
    if (!newReport.userId || !newReport.patientName || !newReport.department || !newReport.findings) {
      toast.error('Please fill required fields')
      return
    }

    setSavingReport(true)
    try {
      const payload = {
        ...newReport,
        userId: parseInt(newReport.userId),
        appointmentId: newReport.appointmentId ? parseInt(newReport.appointmentId) : null,
      }

      if (editingReportId) {
        const res = await adminAPI.updateReport(editingReportId, payload)
        const updated = res.data
        setReports((prev) => prev.map((r) => (r._id === updated._id ? updated : r)))
        toast.success('Report updated')
      } else {
        const res = await adminAPI.createReport(payload)
        const created = res.data
        setReports((prev) => [created, ...prev])
        toast.success('Report created')
      }
      resetReportForm()
      setShowReportForm(false)
    } catch (err) {
      toast.error(err.message || 'Unable to save report')
    } finally {
      setSavingReport(false)
    }
  }

  const handleEditReport = (report) => {
    setEditingReportId(report._id)
    setShowReportForm(true)
    setNewReport({
      userId: report.userId || '',
      patientName: report.patientName || '',
      department: report.department || '',
      findings: report.findings || '',
      prescription: report.prescription || '',
      visitDate: report.visitDate ? report.visitDate.split('T')[0] : todayISO(),
      appointmentId: report.appointmentId || '',
    })
  }

  const handleDeleteReport = async (id) => {
    if (!window.confirm('Delete this report?')) return
    try {
      await adminAPI.deleteReport(id)
      setReports((prev) => prev.filter((r) => r._id !== parseInt(id) && r._id !== id))
      toast.success('Report deleted')
    } catch (err) {
      toast.error(err.message || 'Unable to delete report')
    }
  }

  const handleUpdateUser = async (userId, updates, successMessage) => {
    try {
      const res = await adminAPI.updateUser(userId, updates)
      const updated = res.data
      setUsers((prev) => prev.map((u) => (u._id === updated._id ? updated : u)))
      if (successMessage) toast.success(successMessage)
    } catch (err) {
      toast.error(err.message || 'Unable to update user')
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user?')) return
    try {
      await adminAPI.deleteUser(userId)
      setUsers((prev) => prev.filter((u) => u._id !== parseInt(userId) && u._id !== userId))
      toast.success('User deleted')
    } catch (err) {
      toast.error(err.message || 'Unable to delete user')
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    navigate('/login')
  }

  if (loading) return <div className="dashboard-loading">Loading...</div>

  return (
    <main className="dashboard">
      <div className="dashboard-container">
        <aside className="dashboard-sidebar">
          <div className="user-profile">
            <div className="profile-avatar">A</div>
            <h3 className="profile-name">Admin</h3>
            <p className="profile-email">admin@gmail.com</p>
          </div>
          <nav className="sidebar-menu">
            <button className={activeTab === 'appointments' ? 'menu-item active' : 'menu-item'} onClick={() => setActiveTab('appointments')}>
              📅 Approvals
            </button>
            <button className={activeTab === 'users' ? 'menu-item active' : 'menu-item'} onClick={() => setActiveTab('users')}>
              👥 Manage Users
            </button>
            <button className={activeTab === 'reports' ? 'menu-item active' : 'menu-item'} onClick={() => setActiveTab('reports')}>
              📋 Medical Reports
            </button>
            <hr />
            <button className="menu-item logout-btn" onClick={handleLogout}>🚪 Log Out</button>
          </nav>
        </aside>

        <div className="dashboard-main">
          <div className="welcome-section">
            <h1>Welcome, Admin 👋</h1>
            <p>Approve appointments, manage users, and keep medical history updated.</p>
          </div>

          {activeTab === 'appointments' && (
            <>
              <div className="card">
                <div className="card-header">
                  <h2>⏳ Pending Approvals ({pendingAppointments.length})</h2>
                </div>
                {pendingAppointments.length === 0 ? (
                  <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>All caught up. 🎉</div>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Patient</th>
                          <th>Contact</th>
                          <th>Dept</th>
                          <th>Doctor</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingAppointments.map((a) => (
                          <tr key={a._id}>
                            <td>{a._id}</td>
                            <td>{a.fullName}</td>
                            <td>{a.contact}</td>
                            <td>{a.department}</td>
                            <td>{a.doctor}</td>
                            <td>{a.preferredDate}</td>
                            <td>{a.preferredTime}</td>
                            <td style={{ display: 'flex', gap: '8px' }}>
                              <button className="primary-btn" onClick={() => handleConfirm(a._id)}>Confirm</button>
                              <button className="danger-btn" onClick={() => handleDeleteAppointment(a._id)}>Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header">
                  <h2>✅ Confirmed / Completed ({confirmedAppointments.length})</h2>
                </div>
                {confirmedAppointments.length === 0 ? (
                  <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>Approve pending requests to see them here.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Patient</th>
                          <th>Dept</th>
                          <th>Doctor</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {confirmedAppointments.map((a) => (
                          <tr key={a._id}>
                            <td>{a._id}</td>
                            <td>{a.fullName}</td>
                            <td>{a.department}</td>
                            <td>{a.doctor}</td>
                            <td>{a.preferredDate}</td>
                            <td>{a.preferredTime}</td>
                            <td style={{ color: statusColors[a.status] || '#111827', fontWeight: 700 }}>
                              {(a.status || 'confirmed').toUpperCase()}
                            </td>
                            <td style={{ display: 'flex', gap: '8px' }}>
                              <button className="danger-btn" onClick={() => handleDeleteAppointment(a._id)}>Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'users' && (
            <div className="card">
              <div className="card-header">
                <h2>👥 Manage Users ({users.length})</h2>
              </div>
              {users.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>No users found.</div>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td>{u._id}</td>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td style={{ textTransform: 'capitalize' }}>{u.role || 'patient'}</td>
                          <td style={{ color: (u.status || 'active') === 'active' ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                            {(u.status || 'active').toUpperCase()}
                          </td>
                          <td style={{ display: 'flex', gap: '8px' }}>
                            <button
                              className="primary-btn"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() =>
                                handleUpdateUser(u._id, { status: (u.status || 'active') === 'active' ? 'inactive' : 'active' }, 'User status updated')
                              }
                            >
                              Toggle Status
                            </button>
                            <button
                              className="secondary-btn"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() =>
                                handleUpdateUser(u._id, { role: u.role === 'admin' ? 'patient' : 'admin' }, 'Role updated')
                              }
                            >
                              Toggle Role
                            </button>
                            <button className="danger-btn" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDeleteUser(u._id)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reports' && (
            <>
              <div className="card" style={{ marginBottom: '24px' }}>
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2>📋 Medical Reports ({reports.length})</h2>
                  <button className="primary-btn" onClick={() => setShowReportForm((v) => !v)}>
                    {showReportForm ? 'Close Form' : '+ Add Report'}
                  </button>
                </div>

                {showReportForm && (
                  <form onSubmit={handleSaveReport} style={{ padding: '20px', borderTop: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Patient *</label>
                        <select
                          value={newReport.userId}
                          onChange={(e) => {
                            const selectedUser = users.find((u) => u._id === parseInt(e.target.value))
                            setNewReport({
                              ...newReport,
                              userId: e.target.value,
                              patientName: selectedUser?.name || '',
                            })
                          }}
                          style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        >
                          <option value="">Select patient</option>
                          {users.map((u) => (
                            <option key={u._id} value={u._id}>
                              {u.name} ({u.email})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Department *</label>
                        <select
                          value={newReport.department}
                          onChange={(e) => setNewReport({ ...newReport, department: e.target.value })}
                          style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        >
                          <option value="">Select Department</option>
                          <option value="General">General</option>
                          <option value="Cardiology">Cardiology</option>
                          <option value="Dentistry">Dentistry</option>
                          <option value="Neurology">Neurology</option>
                          <option value="Orthopedics">Orthopedics</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Visit Date *</label>
                        <input
                          type="date"
                          value={newReport.visitDate}
                          onChange={(e) => setNewReport({ ...newReport, visitDate: e.target.value })}
                          style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Link Appointment</label>
                        <select
                          value={newReport.appointmentId}
                          onChange={(e) => setNewReport({ ...newReport, appointmentId: e.target.value })}
                          style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        >
                          <option value="">Optional</option>
                          {appointments.map((a) => (
                            <option key={a._id} value={a._id}>
                              #{a._id} {a.fullName} - {a.preferredDate}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Findings *</label>
                      <textarea
                        value={newReport.findings}
                        onChange={(e) => setNewReport({ ...newReport, findings: e.target.value })}
                        style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', minHeight: '90px', fontFamily: 'inherit' }}
                      />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Prescription</label>
                      <textarea
                        value={newReport.prescription}
                        onChange={(e) => setNewReport({ ...newReport, prescription: e.target.value })}
                        style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', minHeight: '70px', fontFamily: 'inherit' }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <button className="primary-btn" type="submit" disabled={savingReport}>
                        {savingReport ? 'Saving...' : editingReportId ? 'Update Report' : 'Create Report'}
                      </button>
                      {editingReportId && (
                        <button type="button" className="secondary-btn" onClick={resetReportForm}>
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <h2>Report History</h2>
                </div>
                {reports.length === 0 ? (
                  <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>No reports yet.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Patient</th>
                          <th>Department</th>
                          <th>Visit Date</th>
                          <th>Findings</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports.map((r) => (
                          <tr key={r._id}>
                            <td>{r._id}</td>
                            <td>{r.patientName}</td>
                            <td>{r.department}</td>
                            <td>{r.visitDate}</td>
                            <td style={{ maxWidth: '260px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.findings}</td>
                            <td style={{ display: 'flex', gap: '8px' }}>
                              <button className="primary-btn" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleEditReport(r)}>
                                Edit
                              </button>
                              <button className="danger-btn" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDeleteReport(r._id)}>
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}

export default AdminDashboard
