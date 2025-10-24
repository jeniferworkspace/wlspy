import { ExtractJwt, Strategy } from 'passport-jwt'
import { PassportStrategy } from '@nestjs/passport'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Request } from 'express'
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          let token = null

          // 1. Read from Authorization header
          if (req.headers.authorization?.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1]
          }

          // 2. Read from cookies if header is not provided
          if (!token && req.cookies?.access_token) {
            token = req.cookies.access_token
          }

          return token || null
        },
      ]), // ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET_KEY'),
    })
  }

  async validate(payload: any) {
    // if (!payload) throw new UnauthorizedException()
    return { userId: payload.id, username: payload.name, userRole: payload.role }
  }
}
