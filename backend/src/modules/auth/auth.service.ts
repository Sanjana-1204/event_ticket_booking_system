import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository, userRepository } from '../users/user.repository';
import { RegisterResult, User } from './auth.interfaces';
import { RegisterInput } from './auth.validation';

// user registration service
export class AuthService {
  constructor(private userRepository: UserRepository) { }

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
