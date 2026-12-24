import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { ArrowUpRight, Receipt, Target, TrendingUp, Plus, Wallet } from 'lucide-react';
import api from '../services/api';

const COLORS = ['#0d7a6f', '#f59e0b', '#e76f51', '#4f46e5', '#8b5cf6', '#14b8a6', '#ef4444'];

const money = (v) =>
  `₹${Number(v || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function Dashboard() {
  const [s, setS] = useState({});
  const [m, setM] = useState([]);
  const [c, setC] = useState([]);
  const [e, setE] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('expenses/stats/'),
      api.get('expenses/monthly-stats/'),
      api.get('expenses/category-stats/'),
      api.get('expenses/?page_size=5'),
    ])
      .then(([a, b, d, x]) => {
        setS(a.data);
        setM(b.data.slice(-6));
        setC(d.data);
        setE((x.data.results || x.data).slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const monthName = now.toLocaleDateString('en-US', { month: 'long' });

  const budgetPercent = s.budget ? Math.min(100, (s.monthly_expenses / s.budget) * 100) : 0;
  const budgetColor =
    budgetPercent > 90 ? '#ef4444' : budgetPercent > 75 ? '#f59e0b' : '#0d7a6f';

  const kpis = [
    ['Total spent', s.total_expenses, Receipt, 'All time'],
    ['This month', s.monthly_expenses, TrendingUp, monthName],
    ['Monthly budget', s.budget, Target, 'Your target'],
    ['Remaining', s.remaining, Wallet, s.remaining < 0 ? 'Over budget' : 'To stay on track'],
  ];

  return (
    <>
      <div className="eyebrow">
        {dateLabel}
        <span className="livepill">
          <span /> Live overview
        </span>
      </div>

      <div className="pagehead herohead">
        <div>
          <h1>Make every rupee count.</h1>
          <p>A clear view of your spending, one smart choice at a time.</p>
        </div>
        <Link className="primary" to="/expenses/add">
          <Plus size={16} /> Add expense
        </Link>
      </div>

      <div className="stats">
        {kpis.map(([label, value, Icon, note], i) => (
          <div className={`stat stat${i}`} key={label}>
            <div className="statlabel">
              <span>{label}</span>
              <span className="stat-icon">
                <Icon size={17} />
              </span>
            </div>
            <strong>{loading ? '—' : money(value)}</strong>
            <small>{note}</small>
          </div>
        ))}
      </div>

      <div className="charts">
        <div className="panel chartpanel">
          <div className="paneltitle">
            <div>
              <span className="sectionkicker">Momentum</span>
              <h3>Monthly spending</h3>
            </div>
            <button className="chartlink" onClick={() => nav('/analytics')}>
              See details <ArrowUpRight size={14} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={m} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(15,31,28,0.06)" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#647470' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#647470' }}
                tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(13,122,111,0.05)' }}
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid rgba(15,31,28,0.08)',
                  boxShadow: '0 8px 24px rgba(15,31,28,0.08)',
                  fontSize: 12,
                }}
                formatter={(v) => [money(v), 'Spent']}
              />
              <Bar dataKey="total" fill="#0d7a6f" radius={[8, 8, 2, 2]} barSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chartpanel categorypanel">
          <div className="paneltitle">
            <div>
              <span className="sectionkicker">Where it goes</span>
              <h3>Category split</h3>
            </div>
            <Link className="chartlink" to="/categories">
              Explore <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="donutwrap">
            <ResponsiveContainer width="50%" height={190}>
              <PieChart>
                <Pie
                  data={c}
                  dataKey="total"
                  nameKey="label"
                  innerRadius={54}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {c.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid rgba(15,31,28,0.08)',
                    fontSize: 12,
                  }}
                  formatter={(v) => money(v)}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="legend">
              {c.slice(0, 5).map((x, i) => (
                <Link
                  to={`/expenses?category=${encodeURIComponent(x.label)}`}
                  key={x.label}
                >
                  <i style={{ background: COLORS[i % COLORS.length] }} />
                  <span>{x.label}</span>
                  <b>{money(x.total)}</b>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="lowergrid">
        <div className="panel">
          <div className="paneltitle">
            <div>
              <span className="sectionkicker">Latest activity</span>
              <h3>Recent expenses</h3>
            </div>
            <Link className="chartlink" to="/expenses">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          {e.length ? (
            e.map((x) => (
              <Link className="row" to={`/expenses/${x.id}`} key={x.id}>
                <div className="rowicon">
                  <Receipt size={17} />
                </div>
                <div className="rowcopy">
                  <b>{x.title}</b>
                  <small>
                    {x.category} · {x.payment_method} · {x.date}
                  </small>
                </div>
                <strong>{money(x.amount)}</strong>
                <ArrowUpRight className="rowarrow" size={16} />
              </Link>
            ))
          ) : (
            <div className="empty">
              <b>No expenses recorded yet.</b>
              <span>Start tracking your spending today.</span>
            </div>
          )}
        </div>

        <div className="panel budgetteaser">
          <span className="sectionkicker">Monthly guardrail</span>
          <h3>Budget health</h3>
          <div className="budgetnumber">
            <strong>{Math.round(budgetPercent)}%</strong>
            <span>of budget used</span>
          </div>
          <div className="progress">
            <i style={{ width: `${budgetPercent}%`, background: budgetColor }} />
          </div>
          <p>
            {s.budget
              ? s.remaining >= 0
                ? `${money(s.remaining)} left for the rest of ${monthName}.`
                : `Exceeded by ${money(Math.abs(s.remaining))} this month.`
              : 'Set a monthly budget to stay intentional.'}
          </p>
          <Link className="secondary" to="/budget" style={{ marginTop: 'auto' }}>
            Manage budget <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </>
  );
}
