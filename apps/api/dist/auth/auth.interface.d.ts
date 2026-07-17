export type UserRole = 'employee' | 'hr';
export type LeaveType = 'annual' | 'sick' | 'personal' | 'marriage' | 'maternity';
export interface LeaveRecord {
    date: string;
    type: LeaveType;
    duration: number;
}
export interface MonthlyMealSubsidy {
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
export interface UserProfile {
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
export interface User {
    id: string;
    username: string;
    password: string;
    role: UserRole;
    displayName: string;
    profile: UserProfile;
}
export interface UserPayload {
    sub: string;
    username: string;
    role: UserRole;
    displayName: string;
    iat?: number;
    exp?: number;
}
export interface LoginRequest {
    username: string;
    password: string;
}
export interface LoginResponse {
    access_token: string;
    user: {
        id: string;
        username: string;
        role: UserRole;
        displayName: string;
    };
}
export declare const EMPLOYEE_PROFILE: UserProfile;
export declare const HR_PROFILE: UserProfile;
export declare const PRESET_USERS: User[];
