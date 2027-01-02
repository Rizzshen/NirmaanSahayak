import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const SWAGGER_CDN = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.36.0';

// Shared by main.ts and the e2e tests so both run the same app.
export function configureApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  const config = new DocumentBuilder()
    .setTitle('Nirmaan Sahayak API')
    .setVersion('0.1')
    .build();
  SwaggerModule.setup('/', app, SwaggerModule.createDocument(app, config), {
    raw: ['json'],
    jsonDocumentUrl: 'openapi.json',
    // Vercel doesn't upload Swagger's own CSS and JS, so load them from a CDN; without this the page is blank.
    customCssUrl: `${SWAGGER_CDN}/swagger-ui.css`,
    customJs: [
      `${SWAGGER_CDN}/swagger-ui-bundle.js`,
      `${SWAGGER_CDN}/swagger-ui-standalone-preset.js`,
    ],
  });
}
