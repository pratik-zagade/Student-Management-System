import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import StatCard from '../components/StatCard';
import { IndianRupee, Search, CreditCard, CheckCircle2, Clock, Filter, DollarSign } from 'lucide-react';

const Fees = () => {
  const { user } = useAuth();

  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({
    totalCollectible: 0,
    totalCollected: 0,
    totalPending: 0,
    countPaid: 0,
    countPending: 0
  });

  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Pay Fee Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchFees();
  }, [statusFilter, search]);

  const fetchFees = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        search
      });
      const res = await api.get(`/fees?${params.toString()}`);
      setFees(res.data.fees || []);
      setSummary(res.data.summary || {});
    } catch (err) {
      console.error('Error fetching fees:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPayModal = (feeRecord) => {
    setSelectedFee(feeRecord);
    setPayAmount(feeRecord.pending_amount);
    setIsPayModalOpen(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedFee || !payAmount) return;
    setSaving(true);
    try {
      await api.post('/fees/pay', {
        fee_id: selectedFee.id,
        amount: parseFloat(payAmount)
      });
      setIsPayModalOpen(false);
      fetchFees();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record fee payment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <IndianRupee className="w-7 h-7 text-emerald-400" />
            <span>Student Fee & Billing Management</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track annual tuition fee collections, pending balances, due dates, and payment receipts.
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Collectible Fees"
          value={`₹${(summary.totalCollectible / 100000).toFixed(2)}L`}
          subtext="Annual Target"
          icon={IndianRupee}
          color="indigo"
        />
        <StatCard
          title="Total Fees Collected"
          value={`₹${(summary.totalCollected / 100000).toFixed(2)}L`}
          subtext={`${summary.countPaid || 0} Fully Paid Accounts`}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Total Pending Dues"
          value={`₹${(summary.totalPending / 100000).toFixed(2)}L`}
          subtext={`${summary.countPending || 0} Unpaid/Partial Balances`}
          icon={Clock}
          color="rose"
        />
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-5 rounded-3xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fee by Student Name, Roll ID, Dept..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 pl-10 pr-4 py-2.5 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-300 px-4 py-2.5 focus:outline-none focus:border-emerald-500 w-full sm:w-auto"
          >
            <option value="">All Payment Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Fee Table */}
      <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Total Fee</th>
                <th className="px-6 py-4">Paid Amount</th>
                <th className="px-6 py-4">Pending Due</th>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4">Payment Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-400">
                    Loading fee ledgers...
                  </td>
                </tr>
              ) : fees.length > 0 ? (
                fees.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-100">{f.student_name}</div>
                      <div className="text-xs text-slate-400 font-mono">{f.student_code} • {f.dept_name}</div>
                    </td>

                    <td className="px-6 py-4 font-mono font-bold text-slate-200">
                      ₹{f.total_fee.toLocaleString('en-IN')}
                    </td>

                    <td className="px-6 py-4 font-mono text-emerald-400 font-semibold">
                      ₹{f.paid_amount.toLocaleString('en-IN')}
                    </td>

                    <td className="px-6 py-4 font-mono text-rose-400 font-semibold">
                      ₹{f.pending_amount.toLocaleString('en-IN')}
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-400 font-mono">
                      {f.due_date || '2024-10-15'}
                    </td>

                    <td className="px-6 py-4">
                      <Badge variant={f.status === 'Paid' ? 'success' : f.status === 'Partially Paid' ? 'warning' : 'danger'}>
                        {f.status}
                      </Badge>
                    </td>

                    <td className="px-6 py-4 text-right">
                      {user?.role === 'admin' && f.status !== 'Paid' ? (
                        <button
                          onClick={() => handleOpenPayModal(f)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/20 transition-all inline-flex items-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Record Payment</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 font-medium">Cleared</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-400">
                    No fee records found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Record Modal */}
      <Modal isOpen={isPayModalOpen} onClose={() => setIsPayModalOpen(false)} title="Record Fee Payment Receipt" maxWidth="max-w-md">
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Student Account</p>
            <p className="text-base font-bold text-slate-100">{selectedFee?.student_name}</p>
            <p className="text-xs text-emerald-400 font-mono">Pending Balance: ₹{selectedFee?.pending_amount?.toLocaleString('en-IN')}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Amount (₹) *</label>
            <input
              type="number"
              min="1"
              max={selectedFee?.pending_amount}
              required
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => setIsPayModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-slate-300 bg-slate-800 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/20"
            >
              {saving ? 'Processing...' : 'Confirm Receipt'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Fees;
