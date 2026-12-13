// Authentication business logic for user registration and login.
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository, userRepository } from '../users/user.repository';
import { LoginResult, RegisterResult, User } from './auth.interfaces';
import { LoginInput, RegisterInput } from './auth.validation';
import { AppError } from '../../middleware/errorHandler';

// user registration service
export class AuthService {
  constructor(private userRepository: UserRepository) { }

  // Hashes password, creates a USER account, and returns the user with a signed JWT.
  async register(payload: RegisterInput): Promise<RegisterResult> {
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(payload.password, salt);

    const user = await this.userRepository.create({
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
    });

    const token = this.generateToken(user);

    return { user, token };
  }

  // Verifies user credentials against the stored hash and returns a signed JWT.
  async login(payload: LoginInput): Promise<LoginResult> {
    const userRecord = await this.userRepository.findByEmail(payload.email);

    if (!userRecord) {
      throw new AppError(401, 'Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(payload.password, userRecord.password);

    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid email or password');
    }

    const { password: password, ...user } = userRecord;
    const token = this.generateToken(user);

    return { user, token };
  }

  // Signs a 7-day JWT containing the user's ID and role.
  private generateToken(user: User): string {
    const secret = process.env.JWT_SECRET_KEY;

    if (!secret) {
      throw new Error('JWT_SECRET_KEY is required');
    }

    return jwt.sign(
      { sub: user.id, role: user.role },
      secret,
      { expiresIn: '7d' },
    );
  }
}

export const authService = new AuthService(userRepository);
