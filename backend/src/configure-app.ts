import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Shared by main.ts and the e2e tests so both run the same app.
export function configureApp(app: INestApplication) {
  app.setGlobalPrefix('api');

  const config = new DocumentBuilder()
    .setTitle('Nirmaan Sahayak API')
    .setVersion('0.1')
    .build();
  SwaggerModule.setup('/', app, SwaggerModule.createDocument(app, config), {
    raw: ['json'],
    jsonDocumentUrl: 'openapi.json',
    // Explicit path so Vercel's file tracing uploads Swagger's CSS and JS; without it the page is blank.
    customSwaggerUiPath: join(
      import.meta.dirname,
      '../node_modules/swagger-ui-dist',
    ),
  });
}
