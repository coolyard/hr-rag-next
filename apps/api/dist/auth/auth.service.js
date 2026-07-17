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
var AuthService_1;
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const auth_interface_1 = require("./auth.interface");
let AuthService = AuthService_1 = class AuthService {
    constructor(jwtService) {
        this.jwtService = jwtService;
        this.logger = new common_1.Logger(AuthService_1.name);
        this.users = new Map();
        for (const user of auth_interface_1.PRESET_USERS) {
            this.users.set(user.username, user);
        }
        this.logger.log(`Initialized ${String(this.users.size)} preset users`);
    }
    validateUser(username, password) {
        const user = this.users.get(username);
        if (!user) {
            return null;
        }
        if (user.password !== password) {
            return null;
        }
        return user;
    }
    login(request) {
        const user = this.validateUser(request.username, request.password);
        if (!user) {
            throw new common_1.UnauthorizedException({
                statusCode: 401,
                message: '账号或密码错误',
                error: 'Unauthorized',
                code: 'INVALID_CREDENTIALS',
            });
        }
        const payload = {
            sub: user.id,
            username: user.username,
            role: user.role,
            displayName: user.displayName,
        };
        const token = this.jwtService.sign(payload);
        this.logger.log(`User ${user.username} logged in successfully`);
        return {
            access_token: token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                displayName: user.displayName,
            },
        };
    }
    getUserById(id) {
        for (const user of this.users.values()) {
            if (user.id === id) {
                return user;
            }
        }
        return null;
    }
    getAllUsers() {
        return Array.from(this.users.values());
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof jwt_1.JwtService !== "undefined" && jwt_1.JwtService) === "function" ? _a : Object])
], AuthService);
//# sourceMappingURL=auth.service.js.map