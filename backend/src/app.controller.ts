// app.controller.ts


import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
@Controller()            // nothing inside
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()                 // nothing inside
  getHello(): string {
    return this.appService.getHello();
  }
}