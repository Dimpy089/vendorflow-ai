import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
    Search,
    Plus,
    SlidersHorizontal,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    Users,
} from 'lucide-react';

import api from '../services/api';
import Status from '../components/Status';

export default function Vendors() {
    const [data, setData] = useState({
        vendors: [],
        pagination: {},
    });

    const [q, setQ] = useState('');
    const [status, setStatus] = useState('all');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);

    async function load() {
        setLoading(true);

        try {
            const r = await api.get('/vendors', {
                params: {
                    q,
                    status,
                    page,
                    limit: 8,
                },
            });

            setData(r.data);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const t = setTimeout(load, 250);

        return () => clearTimeout(t);
    }, [q, status, page]);

    return (
        <div className="page-content">
            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <div className="eyebrow">PROCUREMENT DIRECTORY</div>
                    <h1>Vendor directory</h1>
                    <p>
                        Manage your vendor relationships and onboarding status in one place.
                    </p>
                </div>

                <Link to="/vendors/new" className="btn btn-primary">
                    <Plus size={17} />
                    Add new vendor
                </Link>
            </div>

            {/* Vendor Directory */}
            <section className="panel directory-panel">
                {/* Toolbar */}
                <div className="directory-toolbar">
                    <div className="search-field">
                        <Search size={17} />

                        <input
                            placeholder="Search by name, ID, email or tax ID..."
                            value={q}
                            onChange={(e) => {
                                setQ(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>

                    <div className="filter-control">
                        <SlidersHorizontal size={16} />

                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="all">All statuses</option>
                            <option value="approved">Approved</option>
                            <option value="pending">Pending</option>
                            <option value="rejected">Rejected</option>
                            <option value="submitted">Submitted</option>
                        </select>
                    </div>

                    <button
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                            setQ('');
                            setStatus('all');
                        }}
                    >
                        Clear filters
                    </button>
                </div>

                {/* Vendors Table */}
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>VENDOR</th>
                                <th>VENDOR ID</th>
                                <th>COUNTRY</th>
                                <th>SUBMITTED</th>
                                <th>RISK</th>
                                <th>STATUS</th>
                                <th></th>
                            </tr>
                        </thead>

                        <tbody>
                            {data.vendors.map((v) => (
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

                                    <td className="mono">{v.vendorCode}</td>

                                    <td>{v.country}</td>

                                    <td>
                                        {new Date(v.createdAt).toLocaleDateString('en-IN', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                        })}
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

                    {/* Loading State */}
                    {loading && (
                        <div className="table-loading">
                            Loading vendors...
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && !data.vendors.length && (
                        <div className="empty-state">
                            <Users />
                            <b>No matching vendors</b>
                            <span>Try changing your search or filters.</span>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                <div className="table-pagination">
                    <span>
                        Showing{' '}
                        <b>
                            {data.vendors.length ? (page - 1) * 8 + 1 : 0}
                            {'–'}
                            {Math.min(page * 8, data.pagination.total || 0)}
                        </b>{' '}
                        of <b>{data.pagination.total || 0}</b> vendors
                    </span>

                    <div>
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((x) => x - 1)}
                        >
                            <ChevronLeft size={16} />
                        </button>

                        <span>
                            Page {page} of {Math.max(1, data.pagination.pages || 1)}
                        </span>

                        <button
                            disabled={page >= (data.pagination.pages || 1)}
                            onClick={() => setPage((x) => x + 1)}
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}