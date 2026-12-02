import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  UserRound,
  Landmark,
  FileText,
  UploadCloud,
  ShieldCheck,
  Info,
  X,
} from 'lucide-react';

import api from '../services/api';

// Initial Form Data
const initial = {
  companyName: '',
  legalName: '',
  contactName: '',
  email: '',
  phone: '',
  country: 'India',
  address: '',
  businessType: 'Private Limited',
  taxId: '',
  taxIdType: 'GSTIN',

  bank: {
    accountHolder: '',
    accountNumber: '',
    ifsc: '',
    bankName: '',
  },
};

// Document Types
const docTypes = [
  ['incorporation', 'Certificate of incorporation', 'Required'],
  ['tax_certificate', 'Tax registration certificate', 'Required'],
  ['bank_proof', 'Bank proof / cancelled cheque', 'Required'],
  ['address_proof', 'Business address proof', 'Optional'],
  ['compliance', 'Compliance declaration', 'Optional'],
];

export default function NewVendor() {
  const [data, setData] = useState(initial);
  const [docs, setDocs] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const nav = useNavigate();

  // Handle General Form Changes
  const change = (k, v) => {
    setData((p) => ({
      ...p,
      [k]: v,
    }));
  };

  // Handle Banking Details Changes
  const bank = (k, v) => {
    setData((p) => ({
      ...p,
      bank: {
        ...p.bank,
        [k]: v,
      },
    }));
  };

  // Handle Document Selection
  function choose(k, file) {
    setDocs((p) => ({
      ...p,
      [k]: file,
    }));
  }

  // Submit Vendor Form
  async function submit(e) {
    e.preventDefault();

    setBusy(true);
    setError('');

    try {
      const fd = new FormData();

      // Append Form Data
      Object.entries(data).forEach(([k, v]) => {
        fd.append(k, k === 'bank' ? JSON.stringify(v) : v);
      });

      // Append Uploaded Documents
      Object.entries(docs).forEach(([k, v]) => {
        if (v) {
          fd.append(`doc_${k}`, v);
        }
      });

      // API Request
      const r = await api.post('/vendors', fd, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Navigate to Vendor Details
      nav(`/vendors/${r.data.vendor._id}`, {
        state: {
          newSubmission: true,
        },
      });
    } catch (x) {
      setError(x.message || 'Unable to submit vendor');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-content">

      {/* Back Navigation */}
      <Link to="/vendors" className="back-link">
        <ArrowLeft size={16} />
        Back to vendors
      </Link>

      {/* Page Heading */}
      <div className="page-heading compact">
        <div>
          <div className="eyebrow">
            NEW ONBOARDING REQUEST
          </div>

          <h1>Register a vendor</h1>

          <p>
            Collect business, tax, banking and compliance details for verification.
          </p>
        </div>

        <div className="secure-tag">
          <ShieldCheck size={16} />
          Secure submission
        </div>
      </div>

      {/* Vendor Registration Form */}
      <form onSubmit={submit} className="vendor-form">

        <div className="form-main">

          {/* 01. Business Information */}
          <section className="panel form-panel">
            <div className="form-section-title">
              <div className="section-icon">
                <Building2 size={19} />
              </div>

              <div>
                <h3>Business information</h3>
                <p>
                  Tell us about the legal entity you're onboarding.
                </p>
              </div>

              <span>01</span>
            </div>

            <div className="form-grid">
              <div className="field">
                <label>
                  Company / trading name <b>*</b>
                </label>

                <input
                  required
                  value={data.companyName}
                  onChange={(e) =>
                    change('companyName', e.target.value)
                  }
                  placeholder="e.g. Acme Technologies"
                />
              </div>

              <div className="field">
                <label>
                  Registered legal name <b>*</b>
                </label>

                <input
                  required
                  value={data.legalName}
                  onChange={(e) =>
                    change('legalName', e.target.value)
                  }
                  placeholder="As shown on incorporation certificate"
                />
              </div>

              <div className="field">
                <label>
                  Business type <b>*</b>
                </label>

                <select
                  value={data.businessType}
                  onChange={(e) =>
                    change('businessType', e.target.value)
                  }
                >
                  {[
                    'Private Limited',
                    'Public Limited',
                    'LLP',
                    'Partnership',
                    'Sole Proprietorship',
                    'Other',
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>
                  Country of registration <b>*</b>
                </label>

                <select
                  value={data.country}
                  onChange={(e) =>
                    change('country', e.target.value)
                  }
                >
                  {[
                    'India',
                    'United States',
                    'United Kingdom',
                    'Singapore',
                    'United Arab Emirates',
                    'Other',
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>

              <div className="field full-field">
                <label>
                  Registered business address <b>*</b>
                </label>

                <textarea
                  required
                  rows="2"
                  value={data.address}
                  onChange={(e) =>
                    change('address', e.target.value)
                  }
                  placeholder="Street, city, state, postal code"
                />
              </div>
            </div>
          </section>

          {/* 02. Primary Contact */}
          <section className="panel form-panel">
            <div className="form-section-title">
              <div className="section-icon">
                <UserRound size={19} />
              </div>

              <div>
                <h3>Primary contact</h3>
                <p>
                  Who should the procurement team contact?
                </p>
              </div>

              <span>02</span>
            </div>

            <div className="form-grid">
              <div className="field">
                <label>
                  Contact person <b>*</b>
                </label>

                <input
                  required
                  value={data.contactName}
                  onChange={(e) =>
                    change('contactName', e.target.value)
                  }
                  placeholder="Full name"
                />
              </div>

              <div className="field">
                <label>
                  Business email <b>*</b>
                </label>

                <input
                  required
                  type="email"
                  value={data.email}
                  onChange={(e) =>
                    change('email', e.target.value)
                  }
                  placeholder="name@company.com"
                />
              </div>

              <div className="field">
                <label>
                  Phone number <b>*</b>
                </label>

                <input
                  required
                  value={data.phone}
                  onChange={(e) =>
                    change('phone', e.target.value)
                  }
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
          </section>

          {/* 03. Tax Registration */}
          <section className="panel form-panel">
            <div className="form-section-title">
              <div className="section-icon">
                <FileText size={19} />
              </div>

              <div>
                <h3>Tax registration</h3>
                <p>
                  We validate the registration format against the selected tax type.
                </p>
              </div>

              <span>03</span>
            </div>

            <div className="form-grid">
              <div className="field">
                <label>
                  Tax identification type <b>*</b>
                </label>

                <select
                  value={data.taxIdType}
                  onChange={(e) =>
                    change('taxIdType', e.target.value)
                  }
                >
                  {['GSTIN', 'PAN', 'VAT', 'EIN', 'Other'].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    )
                  )}
                </select>
              </div>

              <div className="field">
                <label>
                  Tax identification number <b>*</b>
                </label>

                <input
                  required
                  value={data.taxId}
                  onChange={(e) =>
                    change('taxId', e.target.value.toUpperCase())
                  }
                  placeholder="Enter registration number"
                />
              </div>
            </div>

            <div className="inline-info">
              <Info size={15} />
              Format checks are automated. Registration authenticity is not confirmed against a government registry.
            </div>
          </section>

          {/* 04. Banking Details */}
          <section className="panel form-panel">
            <div className="form-section-title">
              <div className="section-icon">
                <Landmark size={19} />
              </div>

              <div>
                <h3>Banking details</h3>
                <p>
                  Used for payment setup after vendor approval.
                </p>
              </div>

              <span>04</span>
            </div>

            <div className="form-grid">
              <div className="field">
                <label>
                  Account holder name <b>*</b>
                </label>

                <input
                  required
                  value={data.bank.accountHolder}
                  onChange={(e) =>
                    bank('accountHolder', e.target.value)
                  }
                  placeholder="Name on bank account"
                />
              </div>

              <div className="field">
                <label>
                  Bank name <b>*</b>
                </label>

                <input
                  required
                  value={data.bank.bankName}
                  onChange={(e) =>
                    bank('bankName', e.target.value)
                  }
                  placeholder="e.g. HDFC Bank"
                />
              </div>

              <div className="field">
                <label>
                  Account number <b>*</b>
                </label>

                <input
                  required
                  value={data.bank.accountNumber}
                  onChange={(e) =>
                    bank('accountNumber', e.target.value)
                  }
                  placeholder="Bank account number"
                />
              </div>

              <div className="field">
                <label>
                  IFSC / routing code <b>*</b>
                </label>

                <input
                  required
                  value={data.bank.ifsc}
                  onChange={(e) =>
                    bank('ifsc', e.target.value.toUpperCase())
                  }
                  placeholder="e.g. HDFC0001234"
                />
              </div>
            </div>

            <div className="inline-info">
              <ShieldCheck size={15} />
              Account number is stored in the database but excluded from standard directory responses.
            </div>
          </section>

          {/* 05. Supporting Documents */}
          <section className="panel form-panel">
            <div className="form-section-title">
              <div className="section-icon">
                <UploadCloud size={19} />
              </div>

              <div>
                <h3>Supporting documents</h3>
                <p>
                  Upload PDF, JPG or PNG files. Maximum 10 MB per file.
                </p>
              </div>

              <span>05</span>
            </div>

            <div className="document-grid">
              {docTypes.map(([key, label, required]) => (
                <label
                  className="upload-card"
                  key={key}
                >
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) =>
                      choose(key, e.target.files[0])
                    }
                  />

                  <div className="upload-icon">
                    <UploadCloud size={19} />
                  </div>

                  <div className="upload-copy">
                    <b>{label}</b>

                    <small>
                      {docs[key]?.name ||
                        `${required} · PDF, JPG, PNG`}
                    </small>
                  </div>

                  {docs[key] ? (
                    <button
                      type="button"
                      className="remove-file"
                      onClick={(e) => {
                        e.preventDefault();
                        choose(key, null);
                      }}
                    >
                      <X size={15} />
                    </button>
                  ) : (
                    <span className="upload-add">+</span>
                  )}
                </label>
              ))}
            </div>

            <div className="inline-info">
              <Info size={15} />
              Missing required documents will result in a pending status, not automatic rejection.
            </div>
          </section>

          {/* Error Message */}
          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

          {/* Form Actions */}
          <div className="form-actions">
            <span>
              <ShieldCheck size={15} />
              Your information is encrypted in transit.
            </span>

            <div>
              <Link
                to="/vendors"
                className="btn btn-outline"
              >
                Cancel
              </Link>

              <button
                className="btn btn-primary"
                disabled={busy}
              >
                {busy
                  ? 'Submitting & verifying...'
                  : 'Submit for verification'}

                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="form-aside">

          {/* What Happens Next */}
          <div className="panel aside-panel">
            <div className="aside-icon">
              <ShieldCheck size={20} />
            </div>

            <h3>What happens next?</h3>

            <div className="aside-steps">
              <div>
                <i>1</i>

                <span>
                  <b>Submission received</b>
                  <small>
                    Your details and documents are securely stored.
                  </small>
                </span>
              </div>

              <div>
                <i>2</i>

                <span>
                  <b>Automated verification</b>
                  <small>
                    Our rules check completeness and consistency.
                  </small>
                </span>
              </div>

              <div>
                <i>3</i>

                <span>
                  <b>Procurement review</b>
                  <small>
                    A reviewer can resolve flags and make a decision.
                  </small>
                </span>
              </div>

              <div>
                <i>4</i>

                <span>
                  <b>Vendor notified</b>
                  <small>
                    Missing information is sent back for clarification.
                  </small>
                </span>
              </div>
            </div>
          </div>

          {/* Verification Note */}
          <div className="aside-tip">
            <b>Verification note</b>

            <p>
              VendorFlow performs format and cross-field checks.
              It does not independently verify identity, bank ownership,
              or government registration without an external registry integration.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}