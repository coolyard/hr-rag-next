import type { Request } from 'express';
import type { LoginRequest, LoginResponse } from '@/auth/auth.interface';
import { AuthService } from '@/auth/auth.service';
import { UserProfileService } from '@/user-profile/user-profile.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(body: LoginRequest): LoginResponse;
}
export declare class MeController {
    private readonly authService;
    private readonly userProfileService;
    constructor(authService: AuthService, userProfileService: UserProfileService);
    getProfile(req: Request): {
        id: string;
        username: string;
        role: import("@/auth/auth.interface").UserRole;
        displayName: string;
        profile: import("@/auth/auth.interface").UserProfile;
    };
    getLeaveRecords(req: Request, year?: string, month?: string): {
        year: number;
        month: number;
        records: import("@/auth/auth.interface").LeaveRecord[];
        summary: {
            fullDayCount: number;
            halfDayCount: number;
            totalDeduction: number;
        };
    };
    getMealSubsidy(req: Request, year?: string, month?: string): import("@/auth/auth.interface").MonthlyMealSubsidy;
}
