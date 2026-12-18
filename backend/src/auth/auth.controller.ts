import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuthService } from "./auth.service";
import { JwtAuthGuard, AuthenticatedRequest } from "./guards/jwt-auth.guard";
import { GoogleAuthDto } from "./dto/google-auth.dto";

const ACCESS_TOKEN_COOKIE = "access_token";
const ACCESS_TOKEN_MAX_AGE = 60 * 60 * 1000;

type CookieResponse = {
  cookie: (name: string, value: string, options: CookieOptions) => void;
  clearCookie: (name: string, options: CookieOptions) => void;
};

type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
};

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post("google")
  async googleLogin(
    @Body() body: GoogleAuthDto,
    @Res({ passthrough: true }) response: CookieResponse,
  ) {
    if (!body || typeof body.idToken !== "string" || !body.idToken.trim()) {
      throw new BadRequestException("idToken is required");
    }

    const { accessToken, user } = await this.authService.authenticateWithGoogle(
      body.idToken.trim(),
    );

    response.cookie(ACCESS_TOKEN_COOKIE, accessToken, this.getCookieOptions());
    return { user };
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  getCurrentUser(@Req() request: AuthenticatedRequest) {
    return request.user;
  }

  @Post("logout")
  logout(@Res({ passthrough: true }) response: CookieResponse) {
    response.clearCookie(ACCESS_TOKEN_COOKIE, this.getCookieOptions());
    return { message: "Logged out successfully" };
  }

  private getCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.configService.get<string>("NODE_ENV") === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ACCESS_TOKEN_MAX_AGE,
    };
  }
}
