'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { Card, Col, Row, Statistic, Segmented, Empty } from 'antd';
import {
  CarOutlined,
  HistoryOutlined,
  SafetyCertificateOutlined,
  ToolOutlined,
  RiseOutlined,
  FallOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  selectCurrentUser,
  selectIsOwner,
  selectIsAdmin,
  selectIsAuthInitialized,
} from '@/store/auth.slice';
import {
  useGetOverviewQuery,
  useGetRentalsChartQuery,
  useGetRevenueChartQuery,
  useGetExpensesChartQuery,
  useGetRecentReviewsQuery,
  StatsPeriod,
} from '@/services/features/statistics.api';
import { StarDisplay } from '@/components/features/reviews/StarDisplay';

const ACCENT = '#F97316';
const NAVY = '#0B1B3F';
const DANGER = '#EF4444';
const SUCCESS = '#10B981';

const PERIOD_OPTIONS = [
  { label: 'День', value: 'day' },
  { label: 'Місяць', value: 'month' },
  { label: 'Квартал', value: 'quarter' },
  { label: 'Рік', value: 'year' },
];

function formatBucket(iso: string, period: StatsPeriod): string {
  const d = new Date(iso);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  switch (period) {
    case 'day':
      return `${day}.${m}`;
    case 'quarter':
      return `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}`;
    case 'year':
      return `${d.getFullYear()}`;
    default:
      return `${m}.${d.getFullYear()}`;
  }
}

export default function WorkspacePage() {
  const router = useRouter();
  const user = useSelector(selectCurrentUser);
  const isOwner = useSelector(selectIsOwner);
  const isAdmin = useSelector(selectIsAdmin);
  const isInitialized = useSelector(selectIsAuthInitialized);
  const canViewDashboard = isOwner || isAdmin;

  const [period, setPeriod] = useState<StatsPeriod>('month');

  // RBAC: employees/managers cannot see the overview — send them to rentals.
  useEffect(() => {
    if (isInitialized && !canViewDashboard) {
      router.replace('/workspace/rentals');
    }
  }, [isInitialized, canViewDashboard, router]);

  const { data: overview, isLoading: overviewLoading } = useGetOverviewQuery(undefined, {
    skip: !canViewDashboard,
  });
  const { data: rentalsChart = [], isFetching: rentalsFetching } = useGetRentalsChartQuery(period, {
    skip: !canViewDashboard,
  });
  const { data: revenueChart = [], isFetching: revenueFetching } = useGetRevenueChartQuery(period, {
    skip: !canViewDashboard,
  });
  const { data: expensesChart = [], isFetching: expensesFetching } = useGetExpensesChartQuery(
    period,
    {
      skip: !canViewDashboard,
    },
  );
  const { data: reviews = [] } = useGetRecentReviewsQuery(undefined, { skip: !canViewDashboard });

  if (!canViewDashboard) {
    return <div className="text-gray-400 py-16 text-center">Перенаправлення…</div>;
  }

  const rentalsData = rentalsChart.map((p) => ({
    label: formatBucket(p.date, period),
    value: p.value,
  }));
  const revenueData = revenueChart.map((p) => ({
    label: formatBucket(p.date, period),
    value: p.value,
  }));
  const expensesData = expensesChart.map((p) => ({
    label: formatBucket(p.date, period),
    value: p.value,
  }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">Вітаємо, {user?.name}!</h1>
        <p className="text-gray-500 mt-2">Огляд активності вашої компанії у Drivefy Workspace</p>
      </div>

      {/* Top metrics: turnover / expenses / net profit / active rentals */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" className="shadow-sm rounded-[12px] h-full">
            <Statistic
              title="Оборот"
              value={overview?.turnover ?? 0}
              loading={overviewLoading}
              prefix={<WalletOutlined />}
              suffix="$"
              styles={{ content: { color: NAVY, fontWeight: 'bold' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" className="shadow-sm rounded-[12px] h-full">
            <Statistic
              title="Витрати"
              value={overview?.expenses ?? 0}
              loading={overviewLoading}
              prefix={<FallOutlined />}
              suffix="$"
              styles={{ content: { color: DANGER, fontWeight: 'bold' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" className="shadow-sm rounded-[12px] h-full">
            <Statistic
              title="Дохід (чистий)"
              value={overview?.profit ?? 0}
              loading={overviewLoading}
              prefix={<RiseOutlined />}
              suffix="$"
              styles={{
                content: {
                  color: (overview?.profit ?? 0) >= 0 ? SUCCESS : DANGER,
                  fontWeight: 'bold',
                },
              }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" className="shadow-sm rounded-[12px] h-full">
            <Statistic
              title="Активні оренди"
              value={overview?.activeRentals ?? 0}
              loading={overviewLoading}
              prefix={<HistoryOutlined />}
              styles={{ content: { color: ACCENT, fontWeight: 'bold' } }}
            />
          </Card>
        </Col>
      </Row>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* Left: charts */}
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-xl font-bold text-brand-navy">Динаміка</h2>
            <Segmented
              options={PERIOD_OPTIONS}
              value={period}
              onChange={(v) => setPeriod(v as StatsPeriod)}
            />
          </div>

          <Card
            title="Оренди"
            variant="borderless"
            className="shadow-sm rounded-[12px]"
            loading={rentalsFetching && rentalsData.length === 0}
          >
            {rentalsData.length === 0 ? (
              <Empty description="Немає даних за період" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={rentalsData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF1F5" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: '#9CA3AF' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#9CA3AF' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(249,115,22,0.06)' }}
                    contentStyle={{ borderRadius: 12, border: '1px solid #EEF1F5' }}
                    formatter={(v) => [v as number, 'Оренд']}
                  />
                  <Bar dataKey="value" fill={ACCENT} radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card
            title="Дохід"
            variant="borderless"
            className="shadow-sm rounded-[12px]"
            loading={revenueFetching && revenueData.length === 0}
          >
            {revenueData.length === 0 ? (
              <Empty description="Немає даних за період" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={revenueData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={NAVY} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={NAVY} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF1F5" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: '#9CA3AF' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#9CA3AF' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid #EEF1F5' }}
                    formatter={(v) => [`$${v}`, 'Дохід']}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={NAVY}
                    strokeWidth={2}
                    fill="url(#revenueFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card
            title="Витрати"
            variant="borderless"
            className="shadow-sm rounded-[12px]"
            loading={expensesFetching && expensesData.length === 0}
          >
            {expensesData.length === 0 ? (
              <Empty description="Немає даних за період" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={expensesData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="expensesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={DANGER} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={DANGER} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF1F5" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: '#9CA3AF' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#9CA3AF' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid #EEF1F5' }}
                    formatter={(v) => [`$${v}`, 'Витрати']}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={DANGER}
                    strokeWidth={2}
                    fill="url(#expensesFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        {/* Right: reviews + car status */}
        <aside className="w-full xl:w-[360px] shrink-0 flex flex-col gap-6">
          <Card variant="borderless" className="shadow-sm rounded-[12px]">
            <div className="flex flex-col gap-4">
              <span className="text-gray-500 font-medium">Задоволеність клієнтів</span>
              <div className="flex items-end gap-2">
                <span className="text-[44px] leading-none font-extrabold text-brand-navy">
                  {overview?.satisfactionPercentage ?? 0}%
                </span>
                <span className="text-gray-400 text-sm mb-1">
                  {overview?.totalReviews ?? 0} відгуків
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all duration-500"
                  style={{ width: `${overview?.satisfactionPercentage ?? 0}%` }}
                />
              </div>
            </div>
          </Card>

          <Card variant="borderless" className="shadow-sm rounded-[12px]">
            <h3 className="font-bold text-brand-navy mb-3">Стан автопарку</h3>
            <div className="flex flex-col gap-2 text-sm">
              <StatusRow
                icon={<CarOutlined />}
                label="Вільні"
                value={overview?.cars.available ?? 0}
                color="text-green-600"
              />
              <StatusRow
                icon={<HistoryOutlined />}
                label="В оренді"
                value={overview?.cars.rented ?? 0}
                color="text-orange-500"
              />
              <StatusRow
                icon={<ToolOutlined />}
                label="На ТО"
                value={overview?.cars.maintenance ?? 0}
                color="text-amber-500"
              />
              <StatusRow
                icon={<SafetyCertificateOutlined />}
                label="Страховка прострочена"
                value={overview?.cars.insuranceExpired ?? 0}
                color="text-red-500"
              />
            </div>
          </Card>

          <Card variant="borderless" className="shadow-sm rounded-[12px]" title="Останні відгуки">
            {reviews.length === 0 ? (
              <Empty description="Відгуків ще немає" />
            ) : (
              <div className="flex flex-col gap-4 max-h-[460px] overflow-y-auto pr-1">
                {reviews.map((r) => {
                  const content = (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-brand-navy text-sm truncate">
                          {r.author?.name} {r.author?.surname}
                        </span>
                        <StarDisplay rating={r.rating} size={13} />
                      </div>
                      {(r.car?.carBrand?.name || r.car?.carModel?.name) && (
                        <span className="text-[11px] text-gray-400 font-medium">
                          {r.car?.carBrand?.name} {r.car?.carModel?.name}
                        </span>
                      )}
                      {r.comment && (
                        <p className="text-sm text-gray-600 leading-snug">{r.comment}</p>
                      )}
                      {r.rentalId && (
                        <span className="text-[11px] font-semibold text-brand-accent mt-0.5">
                          Бронювання #{r.rentalId} →
                        </span>
                      )}
                    </>
                  );

                  return r.rentalId ? (
                    <Link
                      key={r.id}
                      href={`/workspace/rentals?rentalId=${r.rentalId}`}
                      className="flex flex-col gap-1.5 pb-4 border-b border-gray-50 last:border-0 last:pb-0 -mx-2 px-2 py-1 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      {content}
                    </Link>
                  ) : (
                    <div
                      key={r.id}
                      className="flex flex-col gap-1.5 pb-4 border-b border-gray-50 last:border-0 last:pb-0"
                    >
                      {content}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}

const StatusRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}> = ({ icon, label, value, color }) => (
  <div className="flex items-center justify-between">
    <span className="flex items-center gap-2 text-gray-500">
      <span className={color}>{icon}</span>
      {label}
    </span>
    <span className="font-bold text-brand-navy">{value}</span>
  </div>
);
