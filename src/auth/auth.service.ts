import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { UserRole } from '@prisma/client';

/**
 * AuthService - Extensible Authentication Architecture
 * 
 * This service is designed with modularity in mind to support multiple authentication providers.
 * Current implementation: Email/Password authentication
 * Future extensions: Google OAuth, GitHub OAuth, Facebook, etc.
 * 
 * Design Principles:
 * 1. Provider Abstraction: Methods like `validateUser` and `generateToken` are provider-agnostic
 * 2. Strategy Pattern: Can easily add new auth strategies (OAuth, SAML, etc.)
 * 3. Token Management: Centralized JWT generation for any auth provider
 * 4. User Creation: Flexible user creation that works with any provider
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  /**
   * Register a new user with email/password
   * Future: Can be extended to handle OAuth user registration
   */
  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    this.logger.log(`Registering new user: ${registerDto.email}`);

    const user = await this.usersService.create(
      registerDto.email,
      registerDto.password,
      registerDto.name,
    );

    return this.generateAuthResponse(user);
  }

  /**
   * Login with email/password
   * Future: OAuth providers will have their own login methods (e.g., loginWithGoogle)
   */
  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.validateEmailPassword(loginDto.email, loginDto.password);
    return this.generateAuthResponse(user);
  }

  /**
   * Validate email/password credentials
   * This is specific to email/password auth
   */
  private async validateEmailPassword(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.usersService.validatePassword(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  /**
   * Generate authentication response with JWT token
   * This method is provider-agnostic and can be used by any auth strategy
   */
  private generateAuthResponse(user: any): AuthResponseDto {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  /**
   * FUTURE EXTENSION EXAMPLE: Google OAuth Login
   * 
   * async loginWithGoogle(googleToken: string): Promise<AuthResponseDto> {
   *   // 1. Verify Google token
   *   const googleUser = await this.verifyGoogleToken(googleToken);
   *   
   *   // 2. Find or create user
   *   let user = await this.usersService.findByEmail(googleUser.email);
   *   if (!user) {
   *     user = await this.usersService.createFromOAuth({
   *       email: googleUser.email,
   *       name: googleUser.name,
   *       provider: 'google',
   *       providerId: googleUser.id,
   *     });
   *   }
   *   
   *   // 3. Generate JWT (reuse existing method)
   *   return this.generateAuthResponse(user);
   * }
   */

  /**
   * FUTURE EXTENSION EXAMPLE: GitHub OAuth Login
   * 
   * async loginWithGitHub(githubCode: string): Promise<AuthResponseDto> {
   *   // 1. Exchange code for access token
   *   const githubToken = await this.exchangeGitHubCode(githubCode);
   *   
   *   // 2. Get user info from GitHub API
   *   const githubUser = await this.getGitHubUser(githubToken);
   *   
   *   // 3. Find or create user
   *   let user = await this.usersService.findByEmail(githubUser.email);
   *   if (!user) {
   *     user = await this.usersService.createFromOAuth({
   *       email: githubUser.email,
   *       name: githubUser.name,
   *       provider: 'github',
   *       providerId: githubUser.id,
   *     });
   *   }
   *   
   *   // 4. Generate JWT (reuse existing method)
   *   return this.generateAuthResponse(user);
   * }
   */
}
