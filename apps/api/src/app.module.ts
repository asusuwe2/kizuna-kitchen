import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CatalogModule } from './modules/catalog';
import { AuthModule } from './modules/auth';
import { CustomerAuthModule } from './modules/customer-auth';
import { OAuthModule } from './modules/oauth';
import { OrdersModule } from './modules/orders';
import { PaymentsModule } from './modules/payments';
import { EngagementModule } from './modules/engagement';
import { HealthController } from './modules/health';
import { OutletSeedService } from './modules/outlets-seed';
import { EmployeeSeedService } from './modules/employee-seed';
import { InventoryModule } from './modules/inventory';
import { SelfServiceModule } from './modules/self-service';
import { ScheduleModule } from './modules/schedule';
import { ReportsModule } from './modules/reports';
import { OpsModule } from './modules/ops';
import { KdsGateway } from './modules/realtime.gateway';
import { InMemoryQueue } from './modules/queue';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.local', '.env', '../../.env.local', '../../.env'] }),
    CatalogModule,
    AuthModule,
    CustomerAuthModule,
    OAuthModule,
    OrdersModule,
    PaymentsModule,
    EngagementModule,
    InventoryModule,
    SelfServiceModule,
    ScheduleModule,
    ReportsModule,
    OpsModule
  ],
  controllers: [HealthController],
  providers: [
    OutletSeedService,
    EmployeeSeedService,
    KdsGateway,
    InMemoryQueue,
    { provide: APP_GUARD, useClass: ThrottlerGuard }
  ]
})
export class AppModule {}
