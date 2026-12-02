import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  Users,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  ShieldCheck,
  Activity,
  FileCheck2,
} from 'lucide-react';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

import api from '../services/api';
import Status from '../components/Status';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Dashboard Data
  useEffect(() => {
    api
      .get('/vendors/dashboard')
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const s = data?.stats || {};

  // Statistics Cards
  const cards = [
    [
      'Total vendors',
      s.total || 0,
      'Across all submissions',
      Users,
      '#e9f2ff',
    ],
    [
      'Approved',
      s.approved || 0,
      'Cleared for procurement',
      CheckCircle2,
      '#e5f7ef',
    ],
    [
      'Pending review',
      s.pending || 0,
      'Awaiting more information',
      Clock3,
      '#fff3df',
    ],
    [
      'Rejected',
      s.rejected || 0,
      'Requires resolution',
      AlertTriangle,
      '#ffeded',
    ],
  ];

  // Format Monthly Submission Trend
  const trend = (data?.trend || []).map((x) => ({
    month: new Date(x._id + '-01').toLocaleDateString('en-US', {
      month: 'short',
    }),
    vendors: x.count,
  }));

  return (
    <div className="page-content">

      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            MONDAY, 02 DECEMBER 2026
            <span className="live-dot" />
          </div>

          <h1>
            Good afternoon, Alex <span>✳</span>
          </h1>

          <p>
            Here's what's happening across your vendor operations today.
          </p>
        </div>

        <Link to="/vendors/new" className="btn btn-primary">
          <Plus size={17} />
          Add new vendor
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="stat-grid">
        {cards.map(([label, value, desc, Icon, bg]) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <span>{label}</span>

              <div style={{ background: bg }}>
                <Icon size={18} />
              </div>
            </div>

            <strong>
              {loading ? '—' : value}
            </strong>

            <small>{desc}</small>
          </div>
        ))}
      </div>

      {/* Dashboard Charts and Health */}
      <div className="dashboard-grid">

        {/* Onboarding Activity Chart */}
        <section className="panel trend-panel">
          <div className="panel-heading">
            <div>
              <h3>Onboarding activity</h3>
              <p>
                Vendor submissions over the last 6 months
              </p>
            </div>

            <button className="select-pill">
              Last 6 months⌄
            </button>
          </div>

          <div className="chart-area">
            {trend.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trend}
                  margin={{
                    top: 12,
                    right: 8,
                    left: -22,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="fillTrend"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#35a88b"
                        stopOpacity={0.23}
                      />

                      <stop
                        offset="100%"
                        stopColor="#35a88b"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 5"
                    vertical={false}
                    stroke="#edf0f3"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#8b96a5',
                      fontSize: 12,
                    }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#8b96a5',
                      fontSize: 12,
                    }}
                    allowDecimals={false}
                  />

                  <Tooltip
                    contentStyle={{
                      border: '1px solid #e8edf1',
                      borderRadius: 12,
                      boxShadow: '0 8px 24px #14223812',
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="vendors"
                    stroke="#299b7e"
                    strokeWidth={2.5}
                    fill="url(#fillTrend)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">
                <Activity size={25} />
                <b>No activity data yet</b>
                <span>
                  Vendor submissions will appear here.
                </span>
              </div>
            )}
          </div>

          <div className="chart-legend">
            <span>
              <i />
              New vendor submissions
            </span>

            <span>Updated in real time</span>
          </div>
        </section>

        {/* Verification Health */}
        <section className="panel health-panel">
          <div className="panel-heading">
            <div>
              <h3>Verification health</h3>
              <p>Current portfolio overview</p>
            </div>

            <ShieldCheck size={20} color="#299b7e" />
          </div>

          <div className="health-score">
            <div>
              <strong>
                {s.approvalRate || 0}
                <small>%</small>
              </strong>

              <span>Approval rate</span>
            </div>

            <div
              className="donut"
              style={{
                '--progress': `${s.approvalRate || 0}%`,
              }}
            >
              <div>
                {s.approvalRate || 0}%
              </div>
            </div>
          </div>

          <div className="health-line">
            <span>Average verification score</span>
            <b>{s.averageScore || 0}/100</b>
          </div>

          <div className="progress">
            <i
              style={{
                width: `${s.averageScore || 0}%`,
              }}
            />
          </div>

          <div className="health-note">
            <ShieldCheck size={16} />
            Verification rules are running normally.
          </div>
        </section>
      </div>

      {/* Recent Vendor Submissions */}
      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent vendor submissions</h3>
            <p>
              Latest activity from your onboarding pipeline
            </p>
          </div>

          <Link to="/vendors" className="text-link">
            View all vendors
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>VENDOR</th>
                <th>VENDOR ID</th>
                <th>SUBMITTED</th>
                <th>RISK LEVEL</th>
                <th>STATUS</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {(data?.recent || []).map((v) => (
                <tr key={v._id}>
                  <td>
                    <div className="vendor-cell">
                      <div className="company-logo">
                        {v.companyName?.[0]}
                      </div>

                      <div>
                        <b>{v.companyName}</b>
                        <small>{v.email}</small>
                      </div>
                    </div>
                  </td>

                  <td className="mono">
                    {v.vendorCode}
                  </td>

                  <td>
                    {new Date(v.createdAt).toLocaleDateString(
                      'en-IN',
                      {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      }
                    )}
                  </td>

                  <td>
                    <span className={`risk risk-${v.riskLevel}`}>
                      {v.riskLevel}
                    </span>
                  </td>

                  <td>
                    <Status value={v.status} />
                  </td>

                  <td>
                    <Link
                      to={`/vendors/${v._id}`}
                      className="row-arrow"
                    >
                      <ArrowUpRight size={17} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Empty State */}
          {!data?.recent?.length && !loading && (
            <div className="empty-state">
              <FileCheck2 />

              <b>No vendors yet</b>

              <span>
                Start by submitting your first vendor.
              </span>

              <Link
                to="/vendors/new"
                className="btn btn-primary"
              >
                Add a vendor
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}