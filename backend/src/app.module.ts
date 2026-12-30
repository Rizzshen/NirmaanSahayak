import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DbModule } from './db/db.module.js';
import { HealthController } from './health/health.controller.js';

// app.module.ts
@Module({
  imports: [DbModule],
  controllers: [AppController, HealthController],
  providers: [AppService],
})

export class AppModule {}
