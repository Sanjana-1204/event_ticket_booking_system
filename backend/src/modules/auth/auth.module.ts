import { prisma } from '../../config/database';
import { UserRepository } from '../users/user.repository';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

/**
 * Constructs and wires the auth module dependencies.
 */
export function buildAuthModule() {
  const userRepository = new UserRepository(prisma);
  const authService = new AuthService(userRepository);

  return {
    authController: new AuthController(authService),
  };
}
