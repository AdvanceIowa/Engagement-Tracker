import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const isProd = process.env.NODE_ENV === 'production';

  // Behind a proxy/load balancer (Render, Heroku, nginx...) req.ip must come from X-Forwarded-For,
  // otherwise rate limiting sees every user as the proxy's IP.
  if (isProd) app.set('trust proxy', 1);

  app.use(helmet());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  // Production: only FRONTEND_URL (plus any comma-separated ALLOWED_ORIGINS).
  // Development: any origin is accepted so phones / LAN IPs can reach the API.
  const allowed = [process.env.FRONTEND_URL, ...(process.env.ALLOWED_ORIGINS ?? '').split(',')]
    .map((o) => o?.trim().replace(/\/$/, ''))
    .filter((o): o is string => !!o);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || !isProd || allowed.includes(origin)) return callback(null, true);
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    exposedHeaders: ['Content-Disposition', 'X-Filename'],
  });
  app.use(cookieParser());

  await app.listen(process.env.PORT ?? 3333);
}
bootstrap();
