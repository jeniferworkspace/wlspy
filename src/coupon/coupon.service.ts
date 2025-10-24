import { Injectable, InternalServerErrorException, NotFoundException, ConflictException } from '@nestjs/common'
import { CustomLoggerService } from '../core/utils/logger.service'
import { PrismaService } from '../prisma.service'
// import { CouponDto, CouponUpdateDto } from './dto/coupon.dto'

@Injectable()
export class CouponService {
  private logger = this.loggerService.getLogger('Coupons')

  constructor(
    private prisma: PrismaService,
    private loggerService: CustomLoggerService
  ) {}

  async findAllCoupons() {
    try {
      return await this.prisma.coupon.findMany({
        orderBy: { created_at: 'desc' },
      })
    } catch (error) {
      this.logger.error('findAllCoupons', 'Failed to fetch coupons', error)
      throw new InternalServerErrorException('Failed to fetch coupons')
    }
  }

  async findCouponById(id: number) {
    try {
      const coupon = await this.prisma.coupon.findUnique({
        where: { id },
      })

      if (!coupon) {
        return {
          success: false,
          message: `Coupon with ID ${id} not found`,
        }
        throw new NotFoundException(`Coupon with ID ${id} not found`)
      }
      return {
        success: true,
        message: `Coupon retrive successfully`,
        data: coupon,
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }
      this.logger.error('findCouponById', 'Failed to find coupon', error)
      throw new InternalServerErrorException('Failed to find coupon')
    }
  }

  async findCouponByCode(code: string) {
    try {
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: code.toUpperCase() },
      })

      if (!coupon) {
        throw new NotFoundException(`Coupon with code ${code} not found`)
      }

      return coupon
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }
      this.logger.error('findCouponByCode', 'Failed to find coupon by code', error)
      throw new InternalServerErrorException('Failed to find coupon by code')
    }
  }

  async addCoupon(coupon) {
    try {
      // Check if coupon code already exists
      const existingCoupon = await this.prisma.coupon.findUnique({
        where: { code: coupon.code.toUpperCase() },
      })
      if (existingCoupon) {
        return {
          status: false,
          message: 'Coupon code is already exists',
        }
        throw new ConflictException(`Coupon with code ${coupon.code} already exists`)
      }

      const data = await this.prisma.coupon.create({
        data: {
          code: coupon.code,
          validity: coupon.validity,
          type: coupon.type,
          amount: coupon.amount,
          expire_date: new Date(coupon.expire_date),
          is_active: true,
        },
      })
      return {
        status: true,
        message: 'data retrived successfully',
        data,
      }
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error
      }
      this.logger.error('addCoupon', 'Failed to create coupon', error)
      throw new InternalServerErrorException('Failed to create coupon')
    }
  }

  async updateCoupon(coupon, id: number) {
    try {
      // Check if coupon exists
      await this.findCouponById(id)

      // Check if new code conflicts with existing coupon (if code is being updated)
      if (coupon.code) {
        const existingCoupon = await this.prisma.coupon.findUnique({
          where: { code: coupon.code.toUpperCase() },
        })

        if (existingCoupon && existingCoupon.id !== id) {
          return {
            status: false,
            message: `Coupon with code ${coupon.code} already exists`,
          }
        }
      }

      return await this.prisma.coupon.update({
        data: {
          code: coupon.code,
          validity: coupon.validity,
          type: coupon.type,
          amount: coupon.amount,
          expire_date: new Date(coupon.expire_date),
        },
        where: { id },
      })
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error
      }
      this.logger.error('updateCoupon', 'Failed to update coupon', error)
      throw new InternalServerErrorException('Failed to update coupon')
    }
  }

  async deleteCoupon(id: number) {
    try {
      // Check if coupon exists
      await this.findCouponById(id)

      return await this.prisma.coupon.delete({
        where: { id },
      })
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }
      this.logger.error('deleteCoupon', 'Failed to delete coupon', error)
      throw new InternalServerErrorException('Failed to delete coupon')
    }
  }

  async validateCoupon(code: string, query) {
    try {
      const coupon = await this.findCouponByCode(code)

      // Check if coupon is active
      if (!coupon.is_active) {
        throw new ConflictException('Coupon is not active')
      }

      // Check if coupon is expired
      if (coupon.expire_date && new Date() > new Date(coupon.expire_date)) {
        throw new ConflictException('Coupon has expired')
      }

      return {
        valid: true,
        coupon,
        message: 'Coupon is valid',
      }
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        return {
          valid: false,
          coupon: null,
          message: error.message,
        }
      }
      throw error
    }
  }
}
