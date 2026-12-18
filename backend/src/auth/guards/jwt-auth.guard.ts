import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthService } from "../auth.service";
import { User } from "../../users/users.service";

export type AuthenticatedRequest = {
  headers: {
    authorization?: string;
    cookie?: string;
  };
  user?: User;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookieToken = this.getCookie(request.headers.cookie, "access_token");
    const authorization = request.headers.authorization;
    const bearerToken = authorization?.startsWith("Bearer ")
      ? authorization.slice("Bearer ".length).trim()
      : undefined;
    const token = cookieToken ?? bearerToken;

    if (!token) {
      throw new UnauthorizedException("Authentication token is required");
    }

    request.user = await this.authService.getUserFromAccessToken(token);
    return true;
  }

  private getCookie(cookieHeader: string | undefined, name: string) {
    if (!cookieHeader) {
      return undefined;
    }

    for (const cookie of cookieHeader.split(";")) {
      const separatorIndex = cookie.indexOf("=");
      if (separatorIndex === -1) {
        continue;
      }

      const key = cookie.slice(0, separatorIndex).trim();
      if (key !== name) {
        continue;
      }

      const value = cookie.slice(separatorIndex + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch {
        return undefined;
      }
    }

    return undefined;
  }
}
