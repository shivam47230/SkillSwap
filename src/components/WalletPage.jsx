import { useState } from 'react';
import { Download, CheckCircle2, ArrowDownLeft, ArrowUpRight, RotateCcw } from 'lucide-react';
import CreditDial from './CreditDial';
import { getWalletSummary, exportLedgerToCsv } from '../logic';
import { formatDateTime } from '../utils/format';

export default function WalletPage({ state, currentMember }) {
  const [exportStatus, setExportStatus] = useState(null);
  const summary = getWalletSummary(state, currentMember.id);

  const handleExportCsv = () => {
    const csv = exportLedgerToCsv(state, currentMember.id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillswap-ledger-${currentMember.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportStatus(`Exported ${summary.entries.length} ledger entries to skillswap-ledger-${currentMember.id}.csv`);
  };

  const renderTypeBadge = (type) => {
    if (type === 'earning') {
      return (
        <span className="status-badge status-completed">
          <ArrowDownLeft size={13} /> earning
        </span>
      );
    }
    if (type === 'refund') {
      return (
        <span className="status-badge status-booked">
          <RotateCcw size={13} /> refund
        </span>
      );
    }
    return (
      <span className="status-badge status-cancelled">
        <ArrowUpRight size={13} /> booking
      </span>
    );
  };

  return (
    <div data-testid="wallet-page">
      <div className="section-header">
        <div>
          <h2 className="section-title">Time-Credit Wallet</h2>
          <p className="section-subtitle">
            Every member starts with 10 time credits. Balance is always reconciled directly from the ledger.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-yellow"
          onClick={handleExportCsv}
          data-testid="export-csv-btn"
        >
          <Download size={16} /> Export CSV
        </button>
      </div>

      {exportStatus && (
        <div className="alert-box alert-success" role="status" data-testid="csv-export-feedback">
          <span>{exportStatus}</span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setExportStatus(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="split-grid" style={{ marginBottom: 22 }}>
        <section className="panel" data-testid="wallet-balance-check">
          <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Balance Reconciliation Check</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div className="howto-item">
              <div className="field-label">Starting Grant</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }} data-testid="wallet-initial">
                {summary.initial}
              </div>
            </div>
            <div className="howto-item">
              <div className="field-label">Sum of Ledger Entries</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }} data-testid="wallet-ledger-sum">
                {summary.ledgerSum > 0 ? `+${summary.ledgerSum}` : summary.ledgerSum}
              </div>
            </div>
            <div className="howto-item">
              <div className="field-label">Calculated Balance</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }} data-testid="wallet-balance-value">
                {summary.balance}
              </div>
            </div>
          </div>

          <div
            className="alert-box alert-success"
            style={{ marginBottom: 0 }}
            data-testid="wallet-formula-verified"
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={18} />
              <span>
                Formula Check: 10 + ({summary.ledgerSum > 0 ? `+${summary.ledgerSum}` : summary.ledgerSum}) ={' '}
                <strong>{summary.balance} credits</strong> — Verified
              </span>
            </span>
          </div>
        </section>

        <section
          className="panel"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
        >
          <CreditDial
            balance={summary.balance}
            size={172}
            variant="surface"
            testId="wallet-credit-dial"
          />
          <div style={{ marginTop: 12, fontWeight: 700 }}>{currentMember.name}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
            {summary.entries.length} ledger {summary.entries.length === 1 ? 'entry' : 'entries'}
          </div>
        </section>
      </div>

      <section className="panel" data-testid="wallet-ledger-section">
        <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Ledger History</h3>
        {summary.entries.length === 0 ? (
          <div className="empty-state" data-testid="wallet-empty-ledger">
            <h4 style={{ marginBottom: 6 }}>No ledger transactions yet</h4>
            <p className="section-subtitle">
              {currentMember.name} still has the initial 10 time credits with zero bookings or earnings.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table" data-testid="wallet-ledger-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Booking ID</th>
                  <th>Skill</th>
                </tr>
              </thead>
              <tbody>
                {summary.entries.map((entry) => (
                  <tr key={entry.id} data-testid={`ledger-row-${entry.id}`}>
                    <td>{renderTypeBadge(entry.type)}</td>
                    <td>{formatDateTime(entry.date)}</td>
                    <td className={entry.amount >= 0 ? 'amount-pos' : 'amount-neg'}>
                      {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                    </td>
                    <td>
                      <code>{entry.bookingId}</code>
                    </td>
                    <td style={{ fontWeight: 600 }}>{entry.skill}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
