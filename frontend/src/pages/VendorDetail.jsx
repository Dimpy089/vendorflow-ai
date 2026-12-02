import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
    ArrowLeft,
    ShieldCheck,
    Building2,
    Landmark,
    FileText,
    RefreshCw,
    Mail,
    CheckCircle2,
    AlertTriangle,
    Clock3,
    ExternalLink,
    Send,
    LockKeyhole,
} from 'lucide-react';

import api from '../services/api';
import Status from '../components/Status';

export default function VendorDetail() {
    const { id } = useParams();

    const [vendor, setVendor] = useState(null);
    const [activity, setActivity] = useState([]);
    const [busy, setBusy] = useState(false);

    const [message, setMessage] = useState(
        'Please provide the missing or corrected information so we can complete your vendor verification.'
    );

    const [showMail, setShowMail] = useState(false);
    const [error, setError] = useState('');

    async function load() {
        const [v, a] = await Promise.all([
            api.get(`/vendors/${id}`),
            api.get(`/vendors/${id}/activity`),
        ]);

        setVendor(v.data.vendor);
        setActivity(a.data.activities);
    }

    useEffect(() => {
        load().catch((e) => setError(e.message));
    }, [id]);

    async function reverify() {
        setBusy(true);

        try {
            await api.post(`/vendors/${id}/reverify`);
            await load();
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    async function requestInfo() {
        setBusy(true);

        try {
            await api.post(`/vendors/${id}/request-information`, {
                message,
            });

            setShowMail(false);
            await load();
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    async function decision(status) {
        const notes =
            window.prompt(`Optional reviewer note for ${status}:`) || '';

        setBusy(true);

        try {
            await api.patch(`/vendors/${id}/decision`, {
                status,
                reviewNotes: notes,
            });

            await load();
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    if (!vendor) {
        return (
            <div className="loading-page">
                Loading vendor record...
            </div>
        );
    }

    const critical = vendor.issues?.some(
        (x) => x.severity === 'critical'
    );

    return (
        <div className="page-content">
            {/* Back Navigation */}
            <Link to="/vendors" className="back-link">
                <ArrowLeft size={16} />
                Back to vendor directory
            </Link>

            {/* Vendor Header */}
            <div className="detail-heading">
                <div className="detail-identity">
                    <div className="detail-logo">
                        {vendor.companyName?.[0]}
                    </div>

                    <div>
                        <div className="eyebrow">
                            {vendor.vendorCode}
                            <span className="detail-dot">·</span>
                            SUBMITTED{' '}
                            {new Date(vendor.createdAt).toLocaleDateString('en-IN')}
                        </div>

                        <h1>{vendor.companyName}</h1>

                        <p>
                            {vendor.legalName}
                            <span>·</span> {vendor.country}
                        </p>
                    </div>
                </div>

                <div className="detail-actions">
                    <button
                        className="btn btn-outline"
                        onClick={reverify}
                        disabled={busy}
                    >
                        <RefreshCw size={16} />
                        Re-run checks
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={() => setShowMail(true)}
                    >
                        <Mail size={16} />
                        Request information
                    </button>
                </div>
            </div>

            {/* Error Message */}
            {error && <div className="form-error">{error}</div>}

            <div className="detail-grid">
                <div className="detail-main">

                    {/* Onboarding Decision */}
                    <section className="panel decision-panel">
                        <div className="decision-top">
                            <div>
                                <div className="eyebrow">
                                    ONBOARDING DECISION
                                </div>

                                <h2>
                                    <Status value={vendor.status} />
                                </h2>

                                <p>
                                    {vendor.status === 'approved'
                                        ? 'All configured verification checks have passed.'
                                        : vendor.status === 'rejected'
                                            ? 'Critical inconsistencies were detected. Resolve them before reconsidering approval.'
                                            : 'This submission needs additional information or reviewer attention.'}
                                </p>
                            </div>

                            <div className={`score-ring score-${vendor.riskLevel}`}>
                                <b>
                                    {vendor.verificationScore}
                                    <small>/100</small>
                                </b>

                                <span>Verification score</span>
                            </div>
                        </div>

                        <div className="decision-meta">
                            <span>
                                <i className={`risk-dot risk-dot-${vendor.riskLevel}`} />
                                {vendor.riskLevel} risk
                            </span>

                            <span>
                                <Clock3 size={14} />
                                Last checked{' '}
                                {vendor.reviewedAt
                                    ? new Date(vendor.reviewedAt).toLocaleString()
                                    : 'Not yet reviewed'}
                            </span>
                        </div>

                        {vendor.status !== 'approved' && (
                            <div className="decision-buttons">
                                <button
                                    className="btn btn-outline"
                                    onClick={() => decision('pending')}
                                    disabled={busy}
                                >
                                    Keep pending
                                </button>

                                <button
                                    className="btn btn-danger-outline"
                                    onClick={() => decision('rejected')}
                                    disabled={busy}
                                >
                                    Reject vendor
                                </button>

                                <button
                                    className="btn btn-success"
                                    onClick={() => decision('approved')}
                                    disabled={busy || critical}
                                >
                                    Approve vendor
                                    <CheckCircle2 size={16} />
                                </button>
                            </div>
                        )}

                        {critical && (
                            <div className="inline-warning">
                                <AlertTriangle size={15} />
                                Approval is disabled while critical issues remain unresolved.
                            </div>
                        )}
                    </section>

                    {/* Workflow Execution */}
                    <section className="panel run-panel">
                        <div className="panel-heading">
                            <div>
                                <h3>Workflow execution</h3>
                                <p>
                                    Live run record · latest verification pipeline
                                </p>
                            </div>

                            <span className="check-count">
                                RUN COMPLETE
                            </span>
                        </div>

                        <div className="run-stages">
                            {[
                                {
                                    name: 'Submission received',
                                    desc: 'Vendor form and uploaded files persisted',
                                },
                                {
                                    name: 'Document completeness',
                                    desc: 'Required supporting documents checked',
                                },
                                {
                                    name: 'Identity consistency',
                                    desc: 'Legal entity and bank account holder compared',
                                },
                                {
                                    name: 'Tax & bank format checks',
                                    desc: 'Tax registration and IFSC formats validated',
                                },
                                {
                                    name: 'Duplicate screening',
                                    desc: 'Existing vendor records searched',
                                },
                                {
                                    name: 'Decision generated',
                                    desc: `Final outcome: ${vendor.status}`,
                                },
                            ].map((stage, i) => (
                                <div className="run-stage" key={stage.name}>
                                    <div className="run-stage-marker">
                                        <CheckCircle2 size={14} />
                                    </div>

                                    <div>
                                        <b>{stage.name}</b>
                                        <small>{stage.desc}</small>
                                    </div>

                                    <span>
                                        {i === 5 ? 'Decision' : 'Completed'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Verification Results */}
                    <section className="panel checks-panel">
                        <div className="panel-heading">
                            <div>
                                <h3>Verification results</h3>
                                <p>
                                    Automated checks performed on this submission
                                </p>
                            </div>

                            <span className="check-count">
                                {vendor.checks?.filter(
                                    (x) => x.status === 'passed'
                                ).length || 0}
                                /{vendor.checks?.length || 0} passed
                            </span>
                        </div>

                        <div className="checks-list">
                            {vendor.checks?.map((c) => (
                                <div className="check-row" key={c.key}>
                                    <div className={`check-icon check-${c.status}`}>
                                        {c.status === 'passed' ? (
                                            <CheckCircle2 size={17} />
                                        ) : c.status === 'failed' ? (
                                            <AlertTriangle size={17} />
                                        ) : (
                                            <Clock3 size={17} />
                                        )}
                                    </div>

                                    <div className="check-copy">
                                        <b>{c.label}</b>
                                        <p>{c.message}</p>
                                    </div>

                                    <Status value={c.status} />
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Issues & Required Actions */}
                    <section className="panel issues-panel">
                        <div className="panel-heading">
                            <div>
                                <h3>Issues & required actions</h3>
                                <p>
                                    Items that need attention before onboarding is complete
                                </p>
                            </div>

                            <span className="issue-count">
                                {vendor.issues?.length || 0} items
                            </span>
                        </div>

                        {vendor.issues?.length ? (
                            vendor.issues.map((issue, i) => (
                                <div className="issue-row" key={i}>
                                    <div className={`issue-icon issue-${issue.severity}`}>
                                        <AlertTriangle size={16} />
                                    </div>

                                    <div>
                                        <b>{issue.message}</b>
                                        <p>{issue.resolution}</p>
                                        <small>{issue.field}</small>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-issues">
                                <CheckCircle2 size={19} />
                                No outstanding issues found.
                            </div>
                        )}
                    </section>

                    {/* Activity Timeline */}
                    <section className="panel activity-panel">
                        <div className="panel-heading">
                            <div>
                                <h3>Activity timeline</h3>
                                <p>Audit trail for this vendor record</p>
                            </div>
                        </div>

                        <div className="timeline">
                            {activity.map((a) => (
                                <div className="timeline-item" key={a._id}>
                                    <div className="timeline-dot">
                                        <ActivityIcon action={a.action} />
                                    </div>

                                    <div>
                                        <b>{a.description}</b>
                                        <p>
                                            {a.actor?.name || 'System'} ·{' '}
                                            {new Date(a.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Sidebar */}
                <aside className="detail-side">

                    {/* Business Details */}
                    <section className="panel side-info">
                        <div className="panel-heading">
                            <div>
                                <h3>Business details</h3>
                                <p>Registered entity information</p>
                            </div>

                            <Building2 size={18} />
                        </div>

                        <Detail label="Contact person" value={vendor.contactName} />
                        <Detail label="Business email" value={vendor.email} />
                        <Detail label="Phone" value={vendor.phone} />
                        <Detail label="Business type" value={vendor.businessType} />
                        <Detail label="Registered address" value={vendor.address} />
                        <Detail label="Country" value={vendor.country} />
                    </section>

                    {/* Tax & Banking */}
                    <section className="panel side-info">
                        <div className="panel-heading">
                            <div>
                                <h3>Tax & banking</h3>
                                <p>Registration and payment details</p>
                            </div>

                            <Landmark size={18} />
                        </div>

                        <Detail
                            label={vendor.taxIdType}
                            value={vendor.taxId}
                        />

                        <Detail
                            label="Bank account holder"
                            value={vendor.bank?.accountHolder}
                        />

                        <Detail
                            label="Bank"
                            value={vendor.bank?.bankName}
                        />

                        <Detail
                            label="Account number"
                            value={
                                vendor.bank?.accountNumber
                                    ? '•••• ' + vendor.bank.accountNumber.slice(-4)
                                    : 'Hidden'
                            }
                        />

                        <Detail
                            label="IFSC"
                            value={vendor.bank?.ifsc}
                        />

                        <div className="security-note">
                            <LockKeyhole size={14} />
                            Sensitive banking data is restricted.
                        </div>
                    </section>

                    {/* Documents */}
                    <section className="panel side-info">
                        <div className="panel-heading">
                            <div>
                                <h3>Documents</h3>
                                <p>
                                    {vendor.documents?.length || 0} files submitted
                                </p>
                            </div>

                            <FileText size={18} />
                        </div>

                        {vendor.documents?.length ? (
                            vendor.documents.map((d) => (
                                <div className="document-row" key={d._id}>
                                    <div className="doc-file-icon">
                                        <FileText size={17} />
                                    </div>

                                    <div>
                                        <b>{d.originalName}</b>
                                        <small>
                                            {d.type.replaceAll('_', ' ')} ·{' '}
                                            {(d.size / 1024).toFixed(0)} KB
                                        </small>
                                    </div>

                                    <a
                                        href={`/api/vendors/${vendor._id}/documents/${d._id}/download`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <ExternalLink size={15} />
                                    </a>
                                </div>
                            ))
                        ) : (
                            <div className="muted small-pad">
                                No documents uploaded.
                            </div>
                        )}
                    </section>
                </aside>
            </div>

            {/* Request Information Modal */}
            {showMail && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <button
                            className="modal-close"
                            onClick={() => setShowMail(false)}
                        >
                            ×
                        </button>

                        <div className="modal-icon">
                            <Mail size={20} />
                        </div>

                        <h2>Request more information</h2>

                        <p>
                            Prepare a clarification request for{' '}
                            <b>{vendor.contactName}</b> at {vendor.email}.
                            Missing checks will be included automatically.
                        </p>

                        <label>Message to vendor</label>

                        <textarea
                            rows="5"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />

                        <div className="modal-note">
                            If SMTP is configured, this sends an email.
                            Otherwise, the request is saved in the in-app notification center.
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn btn-outline"
                                onClick={() => setShowMail(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={requestInfo}
                                disabled={busy || !message.trim()}
                            >
                                <Send size={15} />
                                {busy ? 'Sending...' : 'Create request'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* Reusable Detail Component */
function Detail({ label, value }) {
    return (
        <div className="detail-field">
            <span>{label}</span>
            <b>{value || '—'}</b>
        </div>
    );
}

/* Activity Timeline Icon */
function ActivityIcon({ action }) {
    return action?.includes('decision') ? (
        <CheckCircle2 size={15} />
    ) : action?.includes('information') ? (
        <Mail size={15} />
    ) : (
        <ShieldCheck size={15} />
    );
}