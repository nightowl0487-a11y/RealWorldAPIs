import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { HttpException, HttpStatus } from '@nestjs/common';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  // app.enableCors({
  //   origin: true,
  //   credentials: true,
  // });

  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:5173'], // ← 네 프론트 주소만!
    credentials: true,
  })

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));

  // ★★★ 모든 에러를 잡아서 500 대신 깔끔하게 반환! ★★★
  app.useGlobalFilters({
    catch(exception: any, host: any) {
      const ctx = host.switchToHttp();
      const response = ctx.getResponse();

      if (exception instanceof HttpException) {
        const status = exception.getStatus();
        const message = exception.getResponse();
        return response.status(status).json(message);
      }

      console.error('Unhandled Error:', exception);
      return response.status(HttpStatus.BAD_REQUEST).json({
        message: exception.message || 'Internal error',
        error: 'Bad Request',
        statusCode: 400,
      });
    },
  } as any);

  // ★★★ Swagger 설정! 이게 없으면 /api 404! ★★★
  const config = new DocumentBuilder()
    .setTitle('RealWorld API')
    .setDescription('RealWorld 20 APIs + Admin APIs')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000, '0.0.0.0');
  console.log(`Swagger running on http://localhost:3000/api`);
}
bootstrap();