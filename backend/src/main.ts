import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: "http://localhost:3000",
    credentials: true,
  });

  const configService = app.get(ConfigService);
  const configuredPort = configService.get<string>("PORT");
  const port = configuredPort ? Number(configuredPort) : 3001;

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("PORT must be a positive integer");
  }

  await app.listen(port);
}

void bootstrap();
