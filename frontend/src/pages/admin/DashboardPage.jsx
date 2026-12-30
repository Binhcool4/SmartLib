import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsApi } from '../../api/analyticsApi';
import { getErrorMessage } from '../../api/axiosClient';
import { formatDate } from '../../utils/formatDate';
import Loading from '../../components/common/Loading';

function KpiCard({ icon, label, value, subtext, tone = 'primary' }) {
  const toneMap = {
    primary: 'bg-surface-container text-primary',
    secondary: 'bg-secondary-container text-on-secondary-container',
    warning: 'bg-amber-100 text-tertiary',
    error: 'bg-error-container text-on-error-container',
  };

  return (
    <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            {label}
          </p>
          <p className="mt-2 font-headline text-3xl font-bold text-on-surface tabular-nums">
            {value}
          </p>
          {subtext && <p className="mt-1 text-xs text-on-surface-variant">{subtext}</p>}
        </div>
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${toneMap[tone]}`}
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            {icon}
          </span>
        </span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [alerts, setAlerts] = useState({ overdueLoans: [], dueSoonLoans: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [overviewRes, alertsRes] = await Promise.all([
        analyticsApi.getOverview(),
        analyticsApi.getOverdue(2),
      ]);
      setOverview(overviewRes.data?.data || null);
      setAlerts(alertsRes.data?.data || { overdueLoans: [], dueSoonLoans: [] });
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải dữ liệu thống kê thư viện.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <Loading label="Đang tải bảng điều khiển thống kê..." />;

  const trends = overview?.dailyTrends || [];
  const maxTrend = Math.max(1, ...trends.flatMap((t) => [t.borrowed, t.returned]));

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">
            Tổng quan thư viện
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Theo dõi số liệu đầu sách, lượt mượn/trả 7 ngày gần nhất và danh sách phiếu sắp hoặc đã quá hạn.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-2 rounded border border-outline-variant bg-surface-lowest px-4 py-2 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">refresh</span>
          Làm mới
        </button>
      </div>

      {error && (
        <div className="rounded border border-error/30 bg-error-container px-4 py-3 text-sm text-on-error-container">
          {error}
        </div>
      )}

      {/* KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon="menu_book"
          label="Đầu sách hoạt động"
          value={overview?.totalBooks ?? 0}
          subtext={`Còn sẵn ${overview?.availableCopies ?? 0} / ${overview?.totalCopies ?? 0} bản`}
          tone="primary"
        />
        <KpiCard
          icon="assignment"
          label="Đang cho mượn"
          value={overview?.activeLoans ?? 0}
          subtext={`Đã trả hoàn tất: ${overview?.returnedLoans ?? 0} phiếu`}
          tone="secondary"
        />
        <KpiCard
          icon="schedule"
          label="Sắp đến hạn (≤ 2 ngày)"
          value={overview?.dueSoonLoans ?? 0}
          subtext="Cần nhắc hạn độc giả"
          tone="warning"
        />
        <KpiCard
          icon="warning"
          label="Phiếu quá hạn"
          value={overview?.overdueLoans ?? 0}
          subtext="Cần ưu tiên thu hồi"
          tone="error"
        />
      </section>

      {/* 7-day Trend Bar Chart */}
      <section className="rounded-lg border border-outline-variant bg-surface-lowest p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/60 pb-4">
          <h2 className="font-headline text-xl font-semibold text-on-surface">
            Biểu đồ mượn / trả 7 ngày gần nhất
          </h2>
          <div className="flex items-center gap-4 text-xs font-semibold text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Lượt mượn
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-success" /> Lượt trả
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-7 gap-3">
          {trends.map((point) => (
            <div key={point.label} className="flex flex-col items-center gap-2">
              <div className="flex h-36 w-full items-end justify-center gap-1.5 rounded bg-surface-low/60 px-2 pb-1">
                <div
                  title={`Mượn: ${point.borrowed}`}
                  className="w-3 rounded-t bg-primary transition-all sm:w-4"
                  style={{ height: `${Math.max(4, Math.round((point.borrowed / maxTrend) * 100))}%` }}
                />
                <div
                  title={`Trả: ${point.returned}`}
                  className="w-3 rounded-t bg-success transition-all sm:w-4"
                  style={{ height: `${Math.max(4, Math.round((point.returned / maxTrend) * 100))}%` }}
                />
              </div>
              <div className="text-center">
                <p className="font-mono text-xs font-semibold text-on-surface tabular-nums">
                  {point.label}
                </p>
                <p className="text-[11px] text-on-surface-variant tabular-nums">
                  {point.borrowed}/{point.returned}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Alerts Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Overdue */}
        <section className="rounded-lg border border-outline-variant bg-surface-lowest shadow-card">
          <div className="flex items-center justify-between border-b border-outline-variant/60 px-5 py-4">
            <h2 className="font-headline text-lg font-semibold text-error">
              Phiếu đã quá hạn ({alerts.overdueLoans.length})
            </h2>
            <Link to="/admin/loans" className="text-xs font-semibold text-primary hover:underline">
              Xử lý →
            </Link>
          </div>
          {alerts.overdueLoans.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-on-surface-variant">
              Không có phiếu mượn nào quá hạn.
            </p>
          ) : (
            <div className="divide-y divide-outline-variant/60">
              {alerts.overdueLoans.slice(0, 6).map((loan) => (
                <div key={loan.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-on-surface">{loan.bookTitle}</p>
                    <p className="truncate text-xs text-on-surface-variant">
                      {loan.userFullName} · {loan.userEmail}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-error-container px-2.5 py-0.5 font-mono text-xs font-semibold text-on-error-container tabular-nums">
                    Hạn {formatDate(loan.dueAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Due Soon */}
        <section className="rounded-lg border border-outline-variant bg-surface-lowest shadow-card">
          <div className="flex items-center justify-between border-b border-outline-variant/60 px-5 py-4">
            <h2 className="font-headline text-lg font-semibold text-tertiary">
              Sắp đến hạn ≤ 2 ngày ({alerts.dueSoonLoans.length})
            </h2>
            <Link to="/admin/loans" className="text-xs font-semibold text-primary hover:underline">
              Xem tất cả →
            </Link>
          </div>
          {alerts.dueSoonLoans.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-on-surface-variant">
              Chưa có phiếu nào sắp đến hạn trong 2 ngày tới.
            </p>
          ) : (
            <div className="divide-y divide-outline-variant/60">
              {alerts.dueSoonLoans.slice(0, 6).map((loan) => (
                <div key={loan.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-on-surface">{loan.bookTitle}</p>
                    <p className="truncate text-xs text-on-surface-variant">
                      {loan.userFullName} · {loan.userEmail}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-tertiary tabular-nums">
                    Hạn {formatDate(loan.dueAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
