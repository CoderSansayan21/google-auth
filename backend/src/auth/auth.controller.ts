import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { JwtAuthGuard, AuthenticatedRequest } from "./guards/jwt-auth.guard";
import { GoogleAuthDto } from "./dto/google-auth.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("google")
  async googleLogin(@Body() body: GoogleAuthDto) {
    if (!body || typeof body.idToken !== "string" || !body.idToken.trim()) {
      throw new BadRequestException("idToken is required");
    }

    return this.authService.authenticateWithGoogle(body.idToken.trim());
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  getCurrentUser(@Req() request: AuthenticatedRequest) {
    return request.user;
  }
}
