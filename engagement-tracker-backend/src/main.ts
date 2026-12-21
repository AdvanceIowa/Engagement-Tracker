import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

async function createApp() {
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

  return app;
}

// Vercel runs this file as a serverless function: it needs an exported request handler
// instead of a listening server. The app is created once and reused across warm invocations.
let handlerReady: Promise<(req: unknown, res: unknown) => void> | undefined;

export default async function handler(req: unknown, res: unknown) {
  handlerReady ??= createApp().then(async (app) => {
    await app.init();
    return app.getHttpAdapter().getInstance();
  });
  return (await handlerReady)(req, res);
}

// Everywhere else (local dev, Render, Docker...) start a normal HTTP server.
if (!process.env.VERCEL) {
  createApp().then((app) => app.listen(process.env.PORT ?? 3333));
}
