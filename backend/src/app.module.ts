import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

// app.module.ts
@Module({
  imports: [],
  controllers: [AppController],   // must be listed
  providers: [AppService],
})

export class AppModule {}
