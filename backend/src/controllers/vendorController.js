import Vendor from '../models/Vendor.js';
import Activity from '../models/Activity.js';
import Notification from '../models/Notification.js';
import path from 'path';
import AppError from '../utils/AppError.js';
import { verifyVendor, requiredDocumentTypes } from '../services/verificationService.js';
import { createVendorNotification } from '../services/notificationService.js';
const fields = ['companyName', 'legalName', 'contactName', 'email', 'phone', 'country', 'address', 'businessType', 'taxId', 'taxIdType'];
function payload(body) {
    const data = {}; for (const f of fields) if (body[f] !== undefined) data[f] = body[f];
    if (body.bank) data.bank = body.bank;
    return data;
}
export async function listVendors(req, res) {
    const { q = '', status, risk, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (risk && risk !== 'all') filter.riskLevel = risk;
    if (q) filter.$or = [{ companyName: { $regex: q, $options: 'i' } }, { legalName: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }, { vendorCode: { $regex: q, $options: 'i' } }, { taxId: { $regex: q, $options: 'i' } }];
    const p = Math.max(1, Number(page)), l = Math.min(100, Math.max(1, Number(limit)));
    const [vendors, total] = await Promise.all([Vendor.find(filter).select('-bank.accountNumber').sort(sort).skip((p - 1) * l).limit(l).lean(), Vendor.countDocuments(filter)]);
    res.json({ success: true, data: { vendors, pagination: { page: p, limit: l, total, pages: Math.ceil(total / l) } } });
}
export async function getVendor(req, res) {
    const vendor = await Vendor.findById(req.params.id).select('+bank.accountNumber');
    if (!vendor) throw new AppError('Vendor not found', 404);
    res.json({ success: true, data: { vendor } });
}
export async function createVendor(req, res) {
    const body = { ...req.body };
    if (typeof body.bank === 'string') { try { body.bank = JSON.parse(body.bank) } catch { throw new AppError('Bank details must be valid JSON', 400) } }
    const data = payload(body);
    const missing = fields.filter(f => !data[f]);
    if (missing.length || !data.bank?.accountHolder || !data.bank?.accountNumber || !data.bank?.ifsc || !data.bank?.bankName) throw new AppError('Please complete all required vendor and banking fields', 400, { missing });
    const documents = Object.values(req.files || {}).flat().map(file => ({ type: file.fieldname.replace('doc_', ''), originalName: file.originalname, filename: file.filename, mimeType: file.mimetype, size: file.size }));
    const duplicate = await Vendor.exists({ $or: [{ taxId: data.taxId }, { email: data.email }] });
    const vendor = await Vendor.create({ ...data, documents, submittedBy: req.user._id });
    const result = verifyVendor({ ...vendor.toObject(), _duplicateFound: !!duplicate });
    vendor.checks = result.checks; vendor.issues = result.issues; vendor.status = result.status; vendor.riskLevel = result.riskLevel; vendor.verificationScore = result.score; vendor.reviewedAt = new Date(); vendor.reviewedBy = req.user._id;
    await vendor.save();
    await Activity.create({ vendor: vendor._id, actor: req.user._id, action: 'submission_received', description: 'Vendor submission received and verification completed', metadata: { status: result.status, score: result.score } });
    res.status(201).json({ success: true, data: { vendor } });
}
export async function reverifyVendor(req, res) {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) throw new AppError('Vendor not found', 404);
    const duplicate = await Vendor.exists({ _id: { $ne: vendor._id }, $or: [{ taxId: vendor.taxId }, { email: vendor.email }] });
    const result = verifyVendor({ ...vendor.toObject(), _duplicateFound: !!duplicate });
    vendor.checks = result.checks; vendor.issues = result.issues; vendor.status = result.status; vendor.riskLevel = result.riskLevel; vendor.verificationScore = result.score; vendor.reviewedBy = req.user._id; vendor.reviewedAt = new Date();
    await vendor.save();
    await Activity.create({ vendor: vendor._id, actor: req.user._id, action: 'verification_run', description: `Verification rerun completed: ${result.status}`, metadata: { score: result.score } });
    res.json({ success: true, data: { vendor } });
}

export async function updateDecision(req, res) {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
        throw new AppError('Vendor not found', 404);
    }

    const { status, reviewNotes } = req.body;

    // Validate requested decision
    const allowedStatuses = ['approved', 'pending', 'rejected'];

    if (!allowedStatuses.includes(status)) {
        throw new AppError(
            'Decision must be approved, pending, or rejected',
            400
        );
    }

    // Normalize verification issues
    const issues = Array.isArray(vendor.issues)
        ? vendor.issues
        : [];

    // Check for critical verification failures
    const hasCriticalIssues = issues.some(
        issue => String(issue.severity).toLowerCase() === 'critical'
    );

    // Check for missing mandatory documents
    const hasMissingRequiredDocuments = issues.some(
        issue => String(issue.code || '').toUpperCase().startsWith('MISSING_')
    );

    // Backend approval protection
    // This check cannot be bypassed by manipulating the frontend.
    if (status === 'approved') {

        if (hasCriticalIssues) {
            throw new AppError(
                'Vendor cannot be approved: Critical verification issues must be resolved first.',
                409
            );
        }

        if (hasMissingRequiredDocuments) {
            throw new AppError(
                'Vendor cannot be approved: All required documents must be submitted first.',
                409
            );
        }
    }
    const previousStatus = vendor.status;
    // Update vendor decision
    vendor.status = status;
    vendor.reviewNotes = reviewNotes || '';
    vendor.reviewedBy = req.user._id;
    vendor.reviewedAt = new Date();

    await vendor.save();

    // Maintain audit trail
    await Activity.create({
        vendor: vendor._id,
        actor: req.user._id,
        action: 'decision_updated',
        description: `Reviewer set status to ${status}`,
        metadata: {
            reviewNotes: reviewNotes || '',
            previousStatus,
            newStatus: status
        }
    });

    res.json({
        success: true,
        message: `Vendor status updated to ${status}`,
        data: { vendor }
    });
}

export async function requestInformation(req, res) {
    const vendor = await Vendor.findById(req.params.id); if (!vendor) throw new AppError('Vendor not found', 404);
    const { message, requestedItems = [] } = req.body;
    if (!message?.trim()) throw new AppError('A message is required', 400);
    const items = requestedItems.length ? requestedItems : vendor.issues.filter(i => i.severity !== 'critical').map(i => i.message);
    const body = `Hello ${vendor.contactName},\\n\\nWe are reviewing your vendor onboarding submission for ${vendor.companyName}.\\n\\nInformation required:\\n${items.map(x => `• ${x}`).join('\\n')}\\n\\n${message}\\n\\nPlease reply with the updated information or documents.\\n\\nRegards,\\nProcurement Team`;
    const notification = await createVendorNotification({ vendor: vendor._id, recipient: vendor.email, subject: `Action required: ${vendor.companyName} vendor onboarding`, body, createdBy: req.user._id });
    await Activity.create({ vendor: vendor._id, actor: req.user._id, action: 'information_requested', description: `Clarification request ${notification.status === 'sent' ? 'emailed' : 'created in app'} for ${vendor.email}`, metadata: { notificationId: notification._id } });
    res.status(201).json({ success: true, data: { notification } });
}
export async function dashboard(req, res) {
    const [total, approved, pending, rejected, recent, byMonth] = await Promise.all([
        Vendor.countDocuments(), Vendor.countDocuments({ status: 'approved' }), Vendor.countDocuments({ status: 'pending' }), Vendor.countDocuments({ status: 'rejected' }),
        Vendor.find().select('-bank.accountNumber').sort('-createdAt').limit(6).lean(),
        Vendor.aggregate([{ $match: { createdAt: { $gte: new Date(Date.now() - 6 * 30 * 86400000) } } }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }])
    ]);
    const avg = await Vendor.aggregate([{ $group: { _id: null, score: { $avg: '$verificationScore' } } }]);
    res.json({ success: true, data: { stats: { total, approved, pending, rejected, approvalRate: total ? Math.round(approved / total * 100) : 0, averageScore: Math.round(avg[0]?.score || 0) }, recent, trend: byMonth } });
}
export async function vendorActivity(req, res) {
    const vendor = await Vendor.findById(req.params.id); if (!vendor) throw new AppError('Vendor not found', 404);
    const [activities, notifications] = await Promise.all([Activity.find({ vendor: vendor._id }).populate('actor', 'name email').sort('-createdAt'), Notification.find({ vendor: vendor._id }).sort('-createdAt')]);
    res.json({ success: true, data: { activities, notifications } });
}
export async function addDocuments(req, res) {
    const vendor = await Vendor.findById(req.params.id); if (!vendor) throw new AppError('Vendor not found', 404);
    const docs = Object.values(req.files || {}).flat().map(file => ({ type: file.fieldname.replace('doc_', ''), originalName: file.originalname, filename: file.filename, mimeType: file.mimetype, size: file.size }));
    if (!docs.length) throw new AppError('Select at least one document', 400);
    vendor.documents.push(...docs); await vendor.save();
    await Activity.create({ vendor: vendor._id, actor: req.user._id, action: 'documents_added', description: `${docs.length} document(s) uploaded` });
    res.status(201).json({ success: true, data: { vendor } });
}
export async function getNotifications(req, res) {
    const notifications = await Notification.find().populate('vendor', 'companyName vendorCode').sort('-createdAt').limit(50);
    res.json({ success: true, data: { notifications } });
}
export async function downloadDocument(req, res, next) {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) throw new AppError('Vendor not found', 404);
    const document = vendor.documents.id(req.params.documentId);
    if (!document) throw new AppError('Document not found', 404);
    const safeName = path.basename(document.filename);
    res.download(path.resolve('uploads', safeName), document.originalName, err => { if (err && !res.headersSent) next(new AppError('Unable to retrieve document', 404)); });
}
