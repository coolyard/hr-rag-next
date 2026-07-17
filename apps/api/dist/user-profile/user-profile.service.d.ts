import type { LeaveRecord, MonthlyMealSubsidy, User, UserProfile } from '@/auth/auth.interface';
import { AuthService } from '@/auth/auth.service';
import type { IUserProfileService } from '@/user-profile/user-profile.interface';
export declare class UserProfileService implements IUserProfileService {
    private readonly authService;
    private readonly logger;
    constructor(authService: AuthService);
    getProfile(userId: string): UserProfile | null;
    getLeaveRecords(userId: string, year: number, month: number): LeaveRecord[];
    getMonthlyMealSubsidy(userId: string, year: number, month: number): MonthlyMealSubsidy | null;
    calculateMonthlyMealSubsidies(leaveRecords: LeaveRecord[], currentYear: number): MonthlyMealSubsidy[];
    isPersonalQuery(query: string): boolean;
    formatForPrompt(profile: UserProfile): string;
    private formatLeaveRecords;
    private formatMealSubsidies;
    getAllUsers(): User[];
}
