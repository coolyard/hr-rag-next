'use client';

import { useCallback, useEffect, useState } from 'react';

import { apiClient } from '@/lib/api-client';

interface LeaveRecord {
  date: string;
  type: 'annual' | 'sick' | 'personal' | 'marriage' | 'maternity';
  duration: number;
}

interface MonthlyMealSubsidy {
  year: number;
  month: number;
  totalWorkdays: number;
  fullDayLeaveCount: number;
  halfDayLeaveCount: number;
  dailyAmount: number;
  totalAmount: number;
  deductedAmount: number;
  payableAmount: number;
  isClaimed: boolean;
  isFuture: boolean;
}

interface UserProfile {
  realName: string;
  department: string;
  position: string;
  level: string;
  hireDate: string;
  probationEndDate: string;
  isProbation: boolean;
  annualLeaveTotal: number;
  annualLeaveUsed: number;
  annualLeaveRemaining: number;
  sickLeaveUsed: number;
  personalLeaveUsed: number;
  marriageLeaveUsed: number;
  maternityLeaveUsed: number;
  reimbursementTotal: number;
  reimbursementPending: number;
  reimbursementApproved: number;
  reimbursementCount: number;
  communicationSubsidy: number;
  transportSubsidy: number;
  mealSubsidy: number;
  lateCountThisMonth: number;
  forgotClockCountThisMonth: number;
  overtimeBalanceHours: number;
  trainingBudgetRemaining: number;
  annualExaminationStatus: 'completed' | 'scheduled' | 'not_yet';
  birthdayBenefitStatus: 'claimed' | 'unclaimed';
  lastPromotionDate: string | null;
  nextEvaluationEligible: boolean;
  leaveRecords: LeaveRecord[];
  monthlyMealSubsidies: MonthlyMealSubsidy[];
}

interface MeResponse {
  id: string;
  username: string;
  role: string;
  displayName: string;
  profile: UserProfile;
}

function formatTenure(hireDate: string): string {
  const hire = new Date(hireDate);
  const now = new Date();
  const years = now.getFullYear() - hire.getFullYear();
  const months = now.getMonth() - hire.getMonth();
  const totalMonths = years * 12 + months;
  if (totalMonths < 12) return `${String(totalMonths)} 个月`;
  return `${String(years)} 年 ${String(months >= 0 ? months : months + 12)} 个月`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const examStatusLabel: Record<string, string> = {
  completed: '已完成',
  scheduled: '已预约',
  not_yet: '未安排',
};
const birthdayStatusLabel: Record<string, string> = { claimed: '已领取', unclaimed: '未领取' };
const LEAVE_TYPE_LABEL: Record<string, string> = {
  annual: '年假',
  sick: '病假',
  personal: '事假',
  marriage: '婚假',
  maternity: '产假',
};
const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

function generateCalendarDays(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

function formatDateStr(year: number, month: number, day: number): string {
  return `${String(year)}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const leaveTypeColors: Record<string, { bg: string; darkBg: string }> = {
  annual: { bg: '#fff9c4', darkBg: '#f9a825' },
  sick: { bg: '#bbdefb', darkBg: '#1976d2' },
  personal: { bg: '#ffe0b2', darkBg: '#ef6c00' },
  marriage: { bg: '#f8bbd0', darkBg: '#c2185b' },
  maternity: { bg: '#e1bee7', darkBg: '#7b1fa2' },
};

export default function ProfilePage() {
  const now = new Date();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await apiClient<MeResponse>('/me');
      setProfile(data.profile);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  const srvMonth = new Date().getMonth() + 1;

  if (loading) {
    return (
      <div className="flex flex-col flex-1 bg-bg-primary">
        <div className="flex-1 max-w-[1200px] w-full mx-auto p-6">
          <div className="flex items-center gap-5 p-6 bg-card-bg rounded-xl shadow mb-6">
            <div className="w-20 h-20 rounded-full bg-skeleton-bg animate-pulse shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-5 w-2/5 bg-skeleton-bg rounded animate-pulse" />
              <div className="h-3.5 w-3/5 bg-skeleton-bg rounded animate-pulse" />
              <div className="h-3.5 w-[30%] bg-skeleton-bg rounded animate-pulse" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-card-bg rounded-xl p-5 shadow flex flex-col gap-3">
                <div className="h-9 w-3/5 bg-skeleton-bg rounded animate-pulse self-center" />
                <div className="h-3.5 w-full bg-skeleton-bg rounded animate-pulse" />
                <div className="h-3.5 w-3/4 bg-skeleton-bg rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="flex flex-col flex-1 bg-bg-primary">
        <div className="flex-1 max-w-[1200px] w-full mx-auto p-6 text-center py-16">
          <p className="text-sm text-text-tertiary mb-4">加载失败，请重试</p>
          <button
            className="px-6 py-2 bg-accent text-white border-none rounded-lg text-sm cursor-pointer hover:opacity-90"
            onClick={() => void fetchProfile()}
            type="button"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  if (!profile) return null;
  const p = profile;

  const leaveMap = new Map<string, LeaveRecord>();
  p.leaveRecords.forEach((r) => leaveMap.set(r.date, r));
  const yearSubsidies = p.monthlyMealSubsidies.filter((s) => s.year === selectedYear);
  const selectedMonthSubsidy = yearSubsidies.find((s) => s.month === selectedMonth);
  const selectedMonthLeaveRecords = p.leaveRecords.filter((r) => {
    const d = new Date(r.date);
    return d.getFullYear() === selectedYear && d.getMonth() + 1 === selectedMonth;
  });
  const availableYears = Array.from(new Set(p.monthlyMealSubsidies.map((s) => s.year))).sort(
    (a, b) => b - a,
  );
  const claimedTotal = yearSubsidies
    .filter((s) => s.isClaimed)
    .reduce((sum, s) => sum + s.payableAmount, 0);
  const unclaimedTotal = yearSubsidies
    .filter((s) => !s.isClaimed && !s.isFuture)
    .reduce((sum, s) => sum + s.payableAmount, 0);
  const calendarDays = generateCalendarDays(selectedYear, selectedMonth);

  return (
    <div className="flex flex-col flex-1 bg-bg-primary">
      <div className="flex-1 max-w-[1200px] w-full mx-auto p-4 sm:p-6">
        <div className="flex items-center gap-5 p-6 bg-card-bg rounded-xl shadow mb-6 max-sm:flex-col max-sm:text-center">
          <div className="w-20 h-20 rounded-full bg-accent text-white flex items-center justify-center text-3xl font-semibold shrink-0">
            {p.realName[0]}
          </div>
          <div className="flex-1">
            <h1 className="m-0 text-2xl font-bold text-text-primary">{p.realName}</h1>
            <p className="mt-1 mb-0 text-sm text-text-secondary">{p.position}</p>
            <p className="mt-0.5 mb-0 text-sm text-text-secondary">{p.department}</p>
            <div className="mt-1 text-xs text-text-tertiary flex items-center gap-2 max-sm:justify-center">
              <span>{formatTenure(p.hireDate)}</span>
              <span>·</span>
              <span>入职 {formatDate(p.hireDate)}</span>
              {p.isProbation && (
                <span className="inline-block px-2 py-0.5 text-xs font-semibold text-white bg-[#f57c00] rounded">
                  试用期
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-card-bg rounded-xl p-5 shadow">
            <h3 className="m-0 mb-4 text-base font-semibold text-text-primary">年假统计</h3>
            <div className="flex justify-between gap-2 mb-3">
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-text-primary">
                  {p.annualLeaveRemaining}
                </span>
                <span className="text-xs text-text-tertiary mt-0.5">剩余</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-text-primary">{p.annualLeaveUsed}</span>
                <span className="text-xs text-text-tertiary mt-0.5">已用</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-text-primary">{p.annualLeaveTotal}</span>
                <span className="text-xs text-text-tertiary mt-0.5">总计</span>
              </div>
            </div>
            <div className="px-3 py-1.5 text-xs font-medium text-text-secondary bg-hover-bg rounded-full text-center">
              {p.annualLeaveRemaining > 2 ? (
                <span className="text-success">余额充足</span>
              ) : p.annualLeaveRemaining > 0 ? (
                <span className="text-warning">即将用尽</span>
              ) : (
                <span className="text-error">已用完</span>
              )}
            </div>
          </div>

          <div className="bg-card-bg rounded-xl p-5 shadow">
            <h3 className="m-0 mb-4 text-base font-semibold text-text-primary">报销统计</h3>
            <div className="flex justify-between gap-2 mb-3">
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-success">{p.reimbursementApproved}</span>
                <span className="text-xs text-text-tertiary mt-0.5">已报销</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-warning">{p.reimbursementPending}</span>
                <span className="text-xs text-text-tertiary mt-0.5">审批中</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-text-primary">{p.reimbursementCount}</span>
                <span className="text-xs text-text-tertiary mt-0.5">总次数</span>
              </div>
            </div>
            <div className="px-3 py-1.5 text-xs font-medium text-text-secondary bg-hover-bg rounded-full text-center">
              总额 ¥{p.reimbursementTotal}
            </div>
          </div>

          <div className="bg-card-bg rounded-xl p-5 shadow">
            <h3 className="m-0 mb-4 text-base font-semibold text-text-primary">考勤统计</h3>
            <div className="flex justify-between gap-2 mb-3">
              <div className="flex flex-col items-center flex-1">
                <span
                  className={`text-2xl font-bold ${p.lateCountThisMonth > 0 ? 'text-warning' : 'text-success'}`}
                >
                  {p.lateCountThisMonth}
                </span>
                <span className="text-xs text-text-tertiary mt-0.5">迟到</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-text-primary">
                  {p.overtimeBalanceHours.toFixed(1)}
                </span>
                <span className="text-xs text-text-tertiary mt-0.5">加班(h)</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-text-primary">
                  {p.sickLeaveUsed +
                    p.personalLeaveUsed +
                    p.marriageLeaveUsed +
                    p.maternityLeaveUsed}
                </span>
                <span className="text-xs text-text-tertiary mt-0.5">请假(天)</span>
              </div>
            </div>
            <div className="px-3 py-1.5 text-xs font-medium text-text-secondary bg-hover-bg rounded-full text-center">
              {p.forgotClockCountThisMonth > 0
                ? `漏打卡 ${String(p.forgotClockCountThisMonth)} 次`
                : '全勤'}
            </div>
          </div>

          <div className="bg-card-bg rounded-xl p-5 shadow">
            <h3 className="m-0 mb-4 text-base font-semibold text-text-primary">福利与培训</h3>
            <div className="flex justify-between gap-2 mb-3">
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-text-primary">
                  {p.trainingBudgetRemaining}
                </span>
                <span className="text-xs text-text-tertiary mt-0.5">培训预算</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-2xl font-bold text-text-primary">
                  {p.communicationSubsidy + p.transportSubsidy}
                </span>
                <span className="text-xs text-text-tertiary mt-0.5">补贴</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span
                  className={`text-2xl font-bold ${p.birthdayBenefitStatus === 'claimed' ? 'text-success' : 'text-warning'}`}
                >
                  {birthdayStatusLabel[p.birthdayBenefitStatus]}
                </span>
                <span className="text-xs text-text-tertiary mt-0.5">生日福利</span>
              </div>
            </div>
            <div className="px-3 py-1.5 text-xs font-medium text-text-secondary bg-hover-bg rounded-full text-center">
              {examStatusLabel[p.annualExaminationStatus]}
            </div>
          </div>
        </div>

        <div className="bg-card-bg rounded-xl p-5 shadow mb-4">
          <div className="flex gap-6 flex-wrap">
            {[
              { label: '通讯补贴', value: p.communicationSubsidy, ok: p.communicationSubsidy > 0 },
              { label: '交通补贴', value: p.transportSubsidy, ok: p.transportSubsidy > 0 },
              { label: '餐补(元/日)', value: p.mealSubsidy, ok: true },
              { label: '漏打卡', value: p.forgotClockCountThisMonth, ok: true },
              { label: '体检', value: examStatusLabel[p.annualExaminationStatus], ok: true },
              {
                label: '生日福利',
                value: birthdayStatusLabel[p.birthdayBenefitStatus],
                ok: p.birthdayBenefitStatus === 'claimed',
              },
              {
                label: '上次晋升',
                value: p.lastPromotionDate ? formatDate(p.lastPromotionDate) : '无',
                ok: true,
              },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center min-w-[80px]">
                <span
                  className={`text-lg font-semibold ${typeof item.value === 'number' && item.ok && item.value > 0 ? 'text-success' : typeof item.value === 'string' && item.ok ? 'text-text-primary' : !item.ok ? 'text-warning' : ''}`}
                >
                  {item.value}
                </span>
                <span className="text-xs text-text-tertiary mt-0.5">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card-bg rounded-xl p-5 shadow mb-4">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h3 className="m-0 text-base font-semibold text-text-primary">请假日历与餐补统计</h3>
            <div className="flex gap-2">
              <select
                className="px-3 py-1.5 border border-input-border rounded-md bg-input-bg text-text-primary text-sm cursor-pointer"
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(Number(e.target.value));
                }}
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y} 年
                  </option>
                ))}
              </select>
              <select
                className="px-3 py-1.5 border border-input-border rounded-md bg-input-bg text-text-primary text-sm cursor-pointer"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(Number(e.target.value));
                }}
              >
                {Array.from(
                  { length: selectedYear >= srvMonth ? new Date().getMonth() + 1 : 12 },
                  (_, i) => i + 1,
                ).map((m) => (
                  <option key={m} value={m}>
                    {m} 月
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-5">
            <div className="min-w-0">
              <div className="grid grid-cols-7 gap-1">
                {WEEKDAY_LABELS.map((d) => (
                  <div
                    key={d}
                    className="text-center text-xs font-semibold text-text-tertiary py-1.5"
                  >
                    {d}
                  </div>
                ))}
                {calendarDays.map((day, i) => {
                  if (day === null) return <div key={`e-${String(i)}`} />;
                  const dateStr = formatDateStr(selectedYear, selectedMonth, day);
                  const leave = leaveMap.get(dateStr);
                  const isToday =
                    day === now.getDate() &&
                    selectedMonth === now.getMonth() + 1 &&
                    selectedYear === now.getFullYear();
                  const ltc = leave ? leaveTypeColors[leave.type] : null;
                  return (
                    <div
                      key={dateStr}
                      className="relative aspect-square flex flex-col items-center justify-center rounded-lg cursor-default"
                      title={
                        leave
                          ? `${LEAVE_TYPE_LABEL[leave.type]} (${leave.duration >= 1 ? '全天' : '半天'})`
                          : undefined
                      }
                    >
                      <div
                        className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full transition-colors ${isToday ? 'font-bold shadow-[0_0_0_2px_var(--accent-color)]' : ''} text-text-primary`}
                        style={leave && ltc ? { background: ltc.bg } : {}}
                      >
                        {day}
                      </div>
                      {leave && (
                        <div
                          className={`w-1.5 h-1.5 rounded-full mt-0.5 ${leave.duration >= 1 ? 'bg-[#666] dark:bg-[#ccc]' : 'bg-transparent border-2 border-dashed border-[#666] dark:border-[#ccc] w-2 h-2'}`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-border-color">
                {Object.entries(leaveTypeColors).map(([type, colors]) => (
                  <span key={type} className="flex items-center gap-1 text-xs text-text-secondary">
                    <span
                      className="inline-block w-3.5 h-3.5 rounded"
                      style={{ background: colors.bg }}
                    />
                    {LEAVE_TYPE_LABEL[type]}
                  </span>
                ))}
                <span className="flex items-center gap-1 text-xs text-text-secondary">
                  <span className="inline-block w-3.5 h-3.5 border-2 border-dashed border-[#666] dark:border-[#ccc] rounded-full bg-transparent" />
                  半天
                </span>
              </div>
            </div>

            <div className="p-4 bg-hover-bg rounded-xl">
              <p className="m-0 mb-4 text-sm font-semibold text-text-primary">
                {selectedYear} 年 {selectedMonth} 月餐补
              </p>
              {selectedMonthSubsidy && !selectedMonthSubsidy.isFuture ? (
                <>
                  <div className="flex flex-col gap-3 mb-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-tertiary">应发金额</span>
                      <span className="text-lg font-semibold text-text-primary">
                        {selectedMonthSubsidy.totalAmount} 元
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-tertiary">扣款</span>
                      <span className="text-lg font-medium text-error">
                        {selectedMonthSubsidy.deductedAmount} 元
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-tertiary">实发金额</span>
                      <span className="text-xl font-bold text-success">
                        {selectedMonthSubsidy.payableAmount} 元
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-text-secondary mb-3 flex items-center gap-1.5">
                    状态：
                    {selectedMonthSubsidy.isClaimed ? (
                      <span className="text-success font-semibold">已申报</span>
                    ) : (
                      <span className="text-error font-semibold">未申报</span>
                    )}
                  </div>
                  {selectedMonthLeaveRecords.length === 0 ? (
                    <p className="text-xs text-text-tertiary m-0">
                      本月无请假记录，餐补全额发放 {selectedMonthSubsidy.totalAmount} 元
                    </p>
                  ) : (
                    <div className="border-t border-border-color pt-3">
                      <ul className="list-none p-0 m-0">
                        {selectedMonthLeaveRecords.map((r) => (
                          <li
                            key={r.date}
                            className="flex items-center gap-2 py-1.5 text-xs text-text-secondary border-b border-border-color last:border-b-0"
                          >
                            <span className="font-medium text-text-primary min-w-[80px]">
                              {r.date}
                            </span>
                            <span className="min-w-[36px]">{LEAVE_TYPE_LABEL[r.type]}</span>
                            <span className="min-w-[32px]">
                              {r.duration >= 1 ? '全天' : '半天'}
                            </span>
                            <span
                              className={`ml-auto text-xs font-medium ${r.duration >= 1 ? 'text-error' : 'text-success'}`}
                            >
                              {r.duration >= 1 ? '扣款 30 元' : '不扣款'}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : selectedMonthSubsidy?.isFuture ? (
                <p className="text-xs text-text-tertiary m-0">
                  {selectedYear} 年 {selectedMonth} 月尚未到来
                </p>
              ) : (
                <p className="text-xs text-text-tertiary m-0">
                  {selectedYear} 年 {selectedMonth} 月暂无餐补数据
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-card-bg rounded-xl p-5 shadow mb-4">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h3 className="m-0 text-base font-semibold text-text-primary">餐补汇总</h3>
            <select
              className="px-3 py-1.5 border border-input-border rounded-md bg-input-bg text-text-primary text-sm cursor-pointer"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(Number(e.target.value));
              }}
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y} 年
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
            {yearSubsidies.map((s) =>
              s.isFuture ? (
                <div
                  key={s.month}
                  className="flex flex-col items-center gap-1 px-2.5 py-2.5 border border-border-color rounded-lg opacity-40 pointer-events-none"
                >
                  <span className="text-xs font-semibold text-text-primary">{s.month}月</span>
                  <span className="text-sm font-bold text-text-primary">—</span>
                </div>
              ) : (
                <button
                  key={s.month}
                  type="button"
                  className={`flex flex-col items-center gap-1 px-2.5 py-2.5 border rounded-lg cursor-pointer font-inherit transition-colors ${s.month === selectedMonth ? 'border-accent shadow-[0_0_0_2px_var(--accent-color)]' : 'border-border-color bg-card-bg hover:border-accent'}`}
                  onClick={() => {
                    setSelectedMonth(s.month);
                  }}
                >
                  <span className="text-xs font-semibold text-text-primary">{s.month}月</span>
                  <span className="text-sm font-bold text-text-primary">{s.payableAmount}</span>
                  <span
                    className={`text-xs font-medium ${s.isClaimed ? 'text-success' : 'text-error'}`}
                  >
                    {s.isClaimed ? '已申报' : '未申报'}
                  </span>
                </button>
              ),
            )}
          </div>
          <div className="flex gap-6 pt-3 border-t border-border-color max-sm:flex-col max-sm:gap-2">
            <span className="text-sm text-text-secondary">
              已申报总额：<span className="font-semibold text-text-primary">{claimedTotal} 元</span>
            </span>
            <span className="text-sm text-text-secondary">
              未申报总额：
              <span className="font-semibold text-text-primary">{unclaimedTotal} 元</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
