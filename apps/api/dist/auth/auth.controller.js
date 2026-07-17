"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeController = exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const public_decorator_1 = require("./public.decorator");
const user_profile_service_1 = require("../user-profile/user-profile.service");
let AuthController = class AuthController {
    constructor(authService) {
        this.authService = authService;
    }
    login(body) {
        return this.authService.login(body);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Object)
], AuthController.prototype, "login", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('api/auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
let MeController = class MeController {
    constructor(authService, userProfileService) {
        this.authService = authService;
        this.userProfileService = userProfileService;
    }
    getProfile(req) {
        const payload = req.user;
        const user = this.authService.getUserById(payload.sub);
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const profile = this.userProfileService.getProfile(user.id);
        if (!profile) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        return {
            id: user.id,
            username: user.username,
            role: user.role,
            displayName: user.displayName,
            profile,
        };
    }
    getLeaveRecords(req, year, month) {
        const payload = req.user;
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const resolvedYear = year ? Number(year) : currentYear;
        const resolvedMonth = month ? Number(month) : currentMonth;
        if (isNaN(resolvedYear) || isNaN(resolvedMonth) || resolvedMonth < 1 || resolvedMonth > 12) {
            throw new common_1.HttpException('Invalid year or month parameter', common_1.HttpStatus.BAD_REQUEST);
        }
        const records = this.userProfileService.getLeaveRecords(payload.sub, resolvedYear, resolvedMonth);
        if (!this.userProfileService.getProfile(payload.sub)) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        const fullDayCount = records
            .filter((r) => r.duration >= 1)
            .reduce((sum, r) => sum + r.duration, 0);
        const halfDayCount = records.filter((r) => r.duration === 0.5).length;
        const totalDeduction = fullDayCount * 30;
        return {
            year: resolvedYear,
            month: resolvedMonth,
            records,
            summary: {
                fullDayCount,
                halfDayCount,
                totalDeduction,
            },
        };
    }
    getMealSubsidy(req, year, month) {
        const payload = req.user;
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const resolvedYear = year ? Number(year) : currentYear;
        const resolvedMonth = month ? Number(month) : currentMonth;
        if (isNaN(resolvedYear) || isNaN(resolvedMonth) || resolvedMonth < 1 || resolvedMonth > 12) {
            throw new common_1.HttpException('Invalid year or month parameter', common_1.HttpStatus.BAD_REQUEST);
        }
        const subsidy = this.userProfileService.getMonthlyMealSubsidy(payload.sub, resolvedYear, resolvedMonth);
        if (!subsidy) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.NOT_FOUND);
        }
        return subsidy;
    }
};
exports.MeController = MeController;
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MeController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Get)('me/leave-records'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('year')),
    __param(2, (0, common_1.Query)('month')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], MeController.prototype, "getLeaveRecords", null);
__decorate([
    (0, common_1.Get)('me/meal-subsidy'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('year')),
    __param(2, (0, common_1.Query)('month')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], MeController.prototype, "getMealSubsidy", null);
exports.MeController = MeController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        user_profile_service_1.UserProfileService])
], MeController);
//# sourceMappingURL=auth.controller.js.map