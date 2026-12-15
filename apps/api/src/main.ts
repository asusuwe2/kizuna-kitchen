import 'reflect-metadata';
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { AppModule } from './app.module';
import { storeDir } from './common/persist';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: false });
  const origin =
    process.env.WEB_ORIGIN ?? 'http://127.0.0.1:3000,http://localhost:3000';

  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.enableCors({ origin: origin.split(','), credentials: true });
  app.setGlobalPrefix('v1');
  app.useWebSocketAdapter(new IoAdapter(app));

  const port = Number(process.env.PORT || process.env.API_PORT || 4000) || 4000;
  // Railway dan hosting lain memakai HOST=0.0.0.0; dev tetap di loopback via HOST di .env.
  const host = process.env.HOST ?? '0.0.0.0';
  await app.listen(port, host);
  console.log(`Kizuna API listening on http://${host}:${port}/v1 (pid ${process.pid})`);
  console.log(`[kizuna:data] Data lokal: ${storeDir()}`);
}

void bootstrap();