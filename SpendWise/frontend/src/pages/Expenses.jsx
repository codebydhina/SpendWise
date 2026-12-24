import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  Trash2,
  Edit3,
  CreditCard,
  Plus,
  X,
} from 'lucide-react';
import api from '../services/api';

const CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Education',
  'Entertainment',
  'Bills & Utilities',
  'Health',
  'Travel',
  'Subscriptions',
  'Other',
];

const PAYMENTS = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other'];

export default function Expenses() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [pay, setPay] = useState('');
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();

  const load = () => {
    setLoading(true);
    api
      .get('expenses/', {
        params: {
          search: q || undefined,
          category: cat || undefined,
          payment_method: pay || undefined,
        },
      })
      .then((r) => setItems(r.data.results || r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setCat(params.get('category') || '');
  }, [params]);

  useEffect(() => {
    load();
  }, [q, cat, pay]);

  const del = async (id) => {
    if (window.confirm('Delete this expense?')) {
      await api.delete(`expenses/${id}/`);
      load();
    }
  };

  const clearFilters = () => {
    setQ('');
    setCat('');
    setPay('');
    if (params.get('category')) setParams({});
  };

  const hasFilters = Boolean(q || cat || pay);
  const total = items.reduce((sum, x) => sum + Number(x.amount), 0);

  return (
    <>
      <div className="eyebrow">
        Your activity{' '}
        <span className="livepill">
          <span /> {items.length} records
        </span>
      </div>

      <div className="pagehead">
        <div>
          <h1>Transactions</h1>
          <p>Every purchase, organized and easy to filter.</p>
        </div>
        <Link className="primary" to="/expenses/add">
          <Plus size={16} /> Add expense
        </Link>
      </div>

      <div className="filterbar">
        <div className="searchbox">
          <Search size={17} />
          <input
            placeholder="Search by title, note or category..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="selectbox">
          <SlidersHorizontal size={16} />
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </div>

        <div className="selectbox">
          <CreditCard size={16} />
          <select value={pay} onChange={(e) => setPay(e.target.value)}>
            <option value="">All payments</option>
            {PAYMENTS.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <button type="button" className="btn-ghost" onClick={clearFilters}>
            <X size={15} /> Clear
          </button>
        )}
      </div>

      <div className="listmeta">
        <span>
          Showing <b>{items.length}</b> {items.length === 1 ? 'expense' : 'expenses'}
        </span>
        <strong>
          ₹{total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}{' '}
          <small>visible total</small>
        </strong>
      </div>

      <div className="panel tablewrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Expense</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Payment</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((x) => (
              <tr key={x.id}>
                <td className="datecell">{x.date}</td>
                <td>
                  <Link className="tabletitle" to={`/expenses/${x.id}`}>
                    {x.title}
                    <small>{x.notes || 'No note added'}</small>
                  </Link>
                </td>
                <td>
                  <span className="categorytag">{x.category}</span>
                </td>
                <td>
                  <b>₹{Number(x.amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</b>
                </td>
                <td>
                  <span className="paypill">{x.payment_method}</span>
                </td>
                <td className="rowactions">
                  <Link title="Edit" to={`/expenses/${x.id}/edit`}>
                    <Edit3 size={15} />
                  </Link>
                  <button title="Delete" onClick={() => del(x.id)}>
                    <Trash2 size={15} />
                  </button>
                  <Link title="Open details" to={`/expenses/${x.id}`}>
                    <ArrowUpRight size={15} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !items.length && (
          <div className="empty">
            <b>No matching expenses.</b>
            <span>Try a different filter or add your first transaction.</span>
          </div>
        )}
      </div>
    </>
  );
}
