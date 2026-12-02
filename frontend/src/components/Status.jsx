const map = {
    approved: ['Approved', 'success'],
    pending: ['Pending', 'warning'],
    rejected: ['Rejected', 'danger'],
    submitted: ['Submitted', 'info'],
    processing: ['Processing', 'info'],
    passed: ['Passed', 'success'],
    failed: ['Failed', 'danger'],
    warning: ['Needs attention', 'warning'],
    manual_review: ['Manual review', 'purple'],
};

export default function Status({ value }) {
    const [label, tone] = map[value] || [
        value || 'Unknown',
        'neutral',
    ];

    return (
        <span className={`status status-${tone}`}>
            <i />
            {label}
        </span>
    );
}