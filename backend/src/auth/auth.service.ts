import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { OAuth2Client } from "google-auth-library";
import { User, UsersService } from "../users/users.service";

type JwtPayload = {
  sub: string;
  email: string;
};

@Injectable()
export class AuthService {
  private readonly googleClient = new OAuth2Client();

  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async authenticateWithGoogle(idToken: string) {
    const clientId = this.configService.get<string>("GOOGLE_CLIENT_ID");
    const jwtSecret = this.configService.get<string>("JWT_SECRET");

    if (!clientId || !jwtSecret) {
      throw new InternalServerErrorException(
        "Authentication configuration is incomplete",
      );
    }

    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: clientId,
      });
      const payload = ticket.getPayload();

      if (!payload?.sub || !payload.email) {
        throw new UnauthorizedException("Invalid Google ID token");
      }

      const user = this.usersService.findOrCreate({
        id: payload.sub,
        email: payload.email,
        name: payload.name ?? "",
        picture: payload.picture ?? "",
      });

      const accessToken = await this.jwtService.signAsync(
        { sub: user.id, email: user.email },
        { secret: jwtSecret },
      );

      return { accessToken, user };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException("Invalid or expired Google ID token");
    }
  }

  async getUserFromAccessToken(token: string): Promise<User> {
    const jwtSecret = this.configService.get<string>("JWT_SECRET");

    if (!jwtSecret) {
      throw new UnauthorizedException("Authentication is not configured");
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: jwtSecret,
      });
      const user = this.usersService.findById(payload.sub);

      if (!user || user.email !== payload.email) {
        throw new UnauthorizedException("Invalid authentication token");
      }

      return user;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException("Invalid authentication token");
    }
  }
}
