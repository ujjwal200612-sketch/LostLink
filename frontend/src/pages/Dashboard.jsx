import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  PlusCircle,
  Package,
  CheckCircle,
  Clock,
  ShieldCheck,
  LogOut,
  Mail,
  Phone,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Badge from '../components/Badge';
import { formatDateDDMMYYYY } from '../utils/dateUtils';
import { useAuth } from '../context/useAuth';
import { itemService } from '../services/api';
import './Dashboard.css';

const DEFAULT_ITEM_IMAGE =
  'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=600&q=80';
const isReunited = (status) => ['resolved', 'reunited'].includes(status?.toLowerCase());

const Dashboard = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inquiries, setInquiries] = useState([]);
  const [reportsError, setReportsError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setItems([]);
      setInquiries([]);
      setReportsError('');
      setLoading(false);
      return;
    }

    setLoading(true);
    setReportsError('');
    itemService
      .getMyReports()
      .then((res) => setItems(res.items))
      .catch((err) => {
        console.error('Error loading your reports:', err);
        setReportsError('Your reports could not be loaded. Please try again later.');
      })
      .finally(() => setLoading(false));
    itemService
      .getMyInquiries()
      .then((res) => setInquiries(res.inquiries || []))
      .catch((err) => console.error('Error loading inquiries:', err));
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-page">
      <div className="container dashboard-container">
        {/* Top Profile Banner */}
        <div className="dashboard-profile-card">
          <div className="profile-info-group">
            <div className="profile-avatar-circle">
              <User size={32} />
            </div>
            <div>
              <div className="profile-badge-row">
                <span className="badge badge-category">Community Member</span>
                {isAuthenticated && <span className="verified-chip"><ShieldCheck size={13} /> Verified</span>}
              </div>
              <h1 className="profile-name">{user?.name || 'Guest User'}</h1>
              <div className="profile-contact-row">
                <span className="contact-item">
                  <Mail size={14} />
                  <span>{user?.email || 'rahul.sharma@lostlink.in'}</span>
                </span>
                {user?.phone && (
                  <span className="contact-item">
                    <Phone size={14} />
                    <span>{user.phone}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="profile-actions-group">
            <Link to="/report">
              <Button variant="primary" size="md" icon={PlusCircle}>
                Report Item
              </Button>
            </Link>
            {isAuthenticated && (
              <Button variant="outline" size="md" icon={LogOut} onClick={handleLogout}>
                Sign Out
              </Button>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="dashboard-metrics-grid">
          <Link to="/dashboard/reports/active" className="dashboard-metric-link" aria-label="View all active reports">
            <Card padding="normal" hoverable className="metric-box">
              <div className="metric-icon-wrap blue">
                <Package size={22} />
              </div>
              <div className="metric-num">
                {loading || reportsError ? '—' : items.filter(item => item.status?.toLowerCase() === 'open').length}
              </div>
              <div className="metric-title">Active Reports</div>
            </Card>
          </Link>

          <Link to="/dashboard/reports/reunited" className="dashboard-metric-link" aria-label="View all reunited items">
            <Card padding="normal" hoverable className="metric-box">
              <div className="metric-icon-wrap green">
                <CheckCircle size={22} />
              </div>
              <div className="metric-num">
                {loading || reportsError ? '—' : items.filter(item => isReunited(item.status)).length}
              </div>
              <div className="metric-title">Items Reunited</div>
            </Card>
          </Link>

          <Card
            padding="normal"
            className="metric-box"
            onClick={() => document.getElementById('received-inquiries')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <div className="metric-icon-wrap amber">
              <Clock size={22} />
            </div>
            <div className="metric-num">{inquiries.length}</div>
            <div className="metric-title">Open Inquiries</div>
          </Card>
        </div>

        {/* User Items List */}
        <div className="dashboard-section-header">
          <div>
            <h2 className="dashboard-section-title">Your Recent Activities</h2>
            <p className="dashboard-section-sub">
              Manage status and review inquiries for items reported by you.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="items-loading-grid">
            {[1, 2].map((n) => (
              <div key={n} className="item-skeleton" />
            ))}
          </div>
        ) : (
          <div className="user-items-table-card">
            {reportsError ? (
              <p className="dashboard-reports-error" role="alert">{reportsError}</p>
            ) : items.length === 0 ? (
              <p className="dashboard-empty-reports">You have not submitted any reports yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="user-items-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Type</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.slice(0, 4).map((item) => (
                      <tr key={item._id}>
                        <td data-label="Item" className="item-name-cell">
                          <div className="table-thumb-wrap">
                            <img
                              src={item.imageUrl || DEFAULT_ITEM_IMAGE}
                              alt={item.title}
                              className="table-thumb"
                              onError={(event) => {
                                if (event.currentTarget.src !== DEFAULT_ITEM_IMAGE) {
                                  event.currentTarget.src = DEFAULT_ITEM_IMAGE;
                                } else {
                                  event.currentTarget.style.visibility = 'hidden';
                                }
                              }}
                            />
                            <div>
                              <div className="table-item-title">{item.title}</div>
                              <div className="table-item-sub">
                                {formatDateDDMMYYYY(item.dateOccurred)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td data-label="Type">
                          <Badge type={item.type === 'lost' ? 'lost' : 'found'} size="sm">
                            {item.type}
                          </Badge>
                        </td>
                        <td data-label="Category">
                          <span className="table-category">{item.category}</span>
                        </td>
                        <td>
                          <span className="table-location">{item.location}</span>
                        </td>
                        <td data-label="Status">
                          <span className={`status-pill ${item.status}`}>
                            {item.status}
                          </span>
                        </td>
                        <td data-label="Action">
                          <Link to={`/items/${item._id}`}>
                            <Button variant="outline" size="sm">
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {/* Received Inquiries */}
        <div className="dashboard-section-header" id="received-inquiries">
          <div>
            <h2 className="dashboard-section-title">Received Inquiries</h2>
            <p className="dashboard-section-sub">
              Messages from people who may have information about your items.
            </p>
          </div>
        </div>

        <div className="user-items-table-card">
          {inquiries.length === 0 ? (
            <p style={{ padding: '24px', textAlign: 'center' }}>
              No inquiries received yet.
            </p>
          ) : (
            inquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="received-inquiry"
              >
                <div className="received-inquiry-content">
                  <h3>{inquiry.itemTitle || 'Your reported item'}</h3>
                  <p className="received-inquiry-message">{inquiry.message}</p>
                  <p className="received-inquiry-sender">
                    From: {inquiry.senderName || 'Name unavailable'}
                  </p>
                  {inquiry.senderEmail && (
                    <p className="received-inquiry-contact">
                      <Mail size={15} />
                      <a href={`mailto:${inquiry.senderEmail}`}>{inquiry.senderEmail}</a>
                    </p>
                  )}
                  {inquiry.senderPhone && (
                    <p className="received-inquiry-contact">
                      <Phone size={15} />
                      <a href={`tel:${inquiry.senderPhone}`}>{inquiry.senderPhone}</a>
                    </p>
                  )}
                  <small>Received: {formatDateDDMMYYYY(inquiry.created_at)}</small>
                </div>
                <div className="received-inquiry-actions">
                  {inquiry.senderEmail ? (
                    <a
                      className="btn btn-primary btn-sm"
                      href={`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(inquiry.senderEmail)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Mail size={15} />
                      <span>Contact Sender</span>
                    </a>
                  ) : inquiry.senderPhone ? (
                    <a
                      className="btn btn-primary btn-sm"
                      href={`tel:${inquiry.senderPhone}`}
                    >
                      <Phone size={15} />
                      <span>Contact Sender</span>
                    </a>
                  ) : (
                    <span className="received-inquiry-no-contact">No contact details available</span>
                  )}
                  {inquiry.senderEmail && inquiry.senderPhone && (
                    <a
                      className="btn btn-outline btn-sm"
                      href={`tel:${inquiry.senderPhone}`}
                    >
                      <Phone size={15} />
                      <span>Call Sender</span>
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
