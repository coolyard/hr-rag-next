import { JwtService } from '@nestjs/jwt';
import type { LoginRequest, LoginResponse, User } from '@/auth/auth.interface';
export declare class AuthService {
    private readonly jwtService;
    private readonly logger;
    private readonly users;
    constructor(jwtService: JwtService);
    validateUser(username: string, password: string): User | null;
    login(request: LoginRequest): LoginResponse;
    getUserById(id: string): User | null;
    getAllUsers(): User[];
}
