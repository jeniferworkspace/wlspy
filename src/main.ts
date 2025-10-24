import { NestFactory } from '@nestjs/core'
import { Logger, ValidationPipe } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module'
import helmet from 'helmet'
import * as cookieParser from 'cookie-parser'
import { NestExpressApplication } from '@nestjs/platform-express'
import { join } from 'path'
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)
  const port = process.env.PORT
  app.use(cookieParser())
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: false,
    })
  )
  app.useStaticAssets(join(__dirname, '..', 'uploads', 'profiles'), {
    prefix: '/',
  })
  // ** Swagger ** //
  const config = new DocumentBuilder()
    .setTitle('Backend Template')
    .setDescription('REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .addCookieAuth('access_token')
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('swagger', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  })

  // ** CORS ** //
  const allowList = [
    'http://localhost:8080',
    'http://localhost:3000',
    'https://mtnfrjz6-3000.inc1.devtunnels.ms',
    'https://1fmnwnvq-3000.inc1.devtunnels.ms',
    'https://xqljp9d3-3000.inc1.devtunnels.m',
  ]
  app.enableCors({
    origin: (origin, callback) => {
      console.log(origin, 'origin')
      if (!origin || allowList.indexOf(origin) !== -1) {
        callback(null, true)
      } else {
        callback(new Error('CORS: Not allowed'), false)
      }
    },
  })

  // ** Helmet ** //
  app.use(helmet())

  // ** PORT ** //
  await app.listen(port, () => {
    Logger.log('Listening at http://localhost:' + port + '/')
  })
}

bootstrap().catch((err) => console.log(err))
