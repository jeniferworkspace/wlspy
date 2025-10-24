import { Injectable, InternalServerErrorException } from '@nestjs/common'
import { CustomLoggerService } from '../core/utils/logger.service'
import { PrismaService } from '../prisma.service'
import { hash } from 'bcrypt'
@Injectable()
export class UserService {
  private logger = this.loggerService.getLogger('Users')
  constructor(
    private prisma: PrismaService,
    private loggerService: CustomLoggerService
  ) {}

  async findAllUsers(filter) {
    const { user_type, page = 1, limit = 10 } = filter
    // Calculate skip value for pagination
    const skip = (page - 1) * limit
    // Build where clause
    const where: any = {}
    if (user_type) {
      where.user_type = user_type
    }
    // Build orderBy clause
    const orderBy: any = {}
    orderBy['createdAt'] = 'desc'

    // Execute queries in parallel
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        // include: {
        //   payments: {
        //     select: {
        //       id: true,
        //       amount: true,
        //       status: true,
        //       plan_name: true,
        //       currency: true,
        //       subscription_period_start: true,
        //       subscription_period_end: true,
        //     },
        //   },
        // },
        skip,
        take: parseInt(limit),
        orderBy,
      }),
      this.prisma.user.count({ where }),
    ])

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limit)
    const hasNext = page < totalPages
    const hasPrev = page > 1
    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    }
  }
  // insert user
  async addUser(user, profileImage?: Express.Multer.File) {
    try {
      let profileImageUrl = null
      if (profileImage) {
        // Store the file path or URL
        profileImageUrl = `/uploads/profiles/${profileImage.filename}`
      }
      const user_data = await this.getUserByEmail(user)
      if (user_data && user_data.length > 0) {
        return {
          success: false,
          message: 'User already exists with this email',
        }
      } else {
        const { profile_image, ...userData } = user
        const userCreateData = {
          ...userData,
          profile_image_url: profileImageUrl || (user.profile_image_url === 'null' ? null : user.profile_image_url),
        }
        console.log(user)
        const users = await this.prisma.user.create({
          data: userCreateData,
        })
        let coupon
        if (user.coupon_code) {
          try {
            // First validate the coupon exists and is active
            coupon = await this.prisma.coupon.findUnique({
              where: { code: user.coupon_code },
            })

            if (!coupon) {
              return {
                success: false,
                message: `Coupon code not found: ${user.coupon_code}`,
              }
            } else if (coupon.expire_date && coupon.expire_date < new Date()) {
              return {
                success: false,
                message: `Coupon has expired: ${user.coupon_code}`,
              }
            } else {
              // Update coupon used count
              await this.prisma.coupon.update({
                where: {
                  code: user.coupon_code,
                },
                data: {
                  used_count: {
                    increment: 1,
                  },
                },
              })
            }
          } catch (couponError) {
            // Log coupon error but don't fail user creation
            this.logger.error('addUser', `Failed to update coupon: ${user.coupon_code}`, couponError)
          }
        }
        return {
          success: true,
          message: 'user created successfully',
          data: users,
          coupon: coupon,
        }
      }
    } catch (error) {
      this.logger.error('addUser', 'Failed to insert user', error)
      throw new InternalServerErrorException()
    }
  }

  async updateUser(user, id: number, profileImage?: Express.Multer.File) {
    try {
      const existingUserCheck = await this.findUserById(id)
      if (!existingUserCheck.success) {
        return {
          success: false,
          message: 'User not found',
        }
      }

      // Get existing user data to preserve current profile image if no new upload
      const existingUser = await this.prisma.user.findUnique({
        where: { id: id },
        select: { profile_image_url: true },
      })

      let profileImageUrl = existingUser?.profile_image_url // Keep existing by default

      // Only update profile image if a new file is uploaded
      if (profileImage) {
        // Store the new file path
        profileImageUrl = `/uploads/profiles/${profileImage.filename}`

        // Delete old profile image if it exists
        if (existingUser?.profile_image_url) {
          const fs = require('fs')
          const path = require('path')
          const oldImagePath = path.join('.', existingUser.profile_image_url)
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath)
          }
        }
      } else if (
        user.profile_image_url === 'null' ||
        user.profile_image_url === null ||
        user.profile_image_url == undefined
      ) {
        // Handle explicit removal of profile image
        profileImageUrl = null

        // Delete existing image if removing
        if (existingUser?.profile_image_url) {
          const fs = require('fs')
          const path = require('path')
          const oldImagePath = path.join('.', existingUser.profile_image_url)
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath)
          }
        }
      }
      // If user.profile_image_url is undefined or not provided, keep existing value

      // Prepare update data, excluding profile_image from DTO
      const { profile_image, profile_image_url, ...userData } = user

      const userUpdateData = {
        ...userData,
        profile_image_url: profileImageUrl,
      }

      console.log('Update data:', userUpdateData, 'Profile image URL:', profileImageUrl)

      const updatedUser = await this.prisma.user.update({
        data: userUpdateData,
        where: { id: id },
      })

      return {
        success: true,
        message: 'User updated successfully',
        data: updatedUser,
      }
    } catch (error) {
      this.logger.error('updateUser', 'Failed to update user', error)
      throw new InternalServerErrorException()
    }
  }

  // delete user
  async deleteUser(userId) {
    try {
      if ((await this.findUserById(userId)).success == true) {
        return await this.prisma.user.delete({ where: { id: userId } })
      } else {
        return {
          success: false,
          message: 'user not found',
        }
      }
    } catch (error) {
      this.logger.error('deleteUser', 'Failed to delete user', error)
      throw new InternalServerErrorException()
    }
  }

  async findUserById(id: number) {
    try {
      const users = await this.prisma.user.findUnique({
        include: {
          payments: {
            select: {
              id: true,
              amount: true,
              status: true,
              plan_name: true,
              currency: true,
              subscription_period_start: true,
              subscription_period_end: true,
            },
          },
        },
        where: { id: id },
      })
      if (users) {
        return {
          success: true,
          message: 'user retrive successfully',
          data: users,
        }
      } else {
        return {
          success: false,
          message: 'user not found',
          data: users,
        }
      }
    } catch (error) {
      this.logger.error('findUser', 'Failed to find user', error)
    }
  }

  async getUserByEmail(user) {
    try {
      return await this.prisma.user.findMany({
        where: { email: user.email, user_type: user.user_type, is_active: true },
      })
    } catch (error) {
      this.logger.error('findUser', 'Failed to find user', error)
    }
  }

  async updatePasswordResetToken(userId: number, resetToken: string, resetTokenExpiry: Date) {
    return await this.prisma.user.update({
      where: { id: userId },
      data: {
        reset_token: resetToken,
        reset_token_expiry: resetTokenExpiry,
      },
    })
  }

  async getUserByResetToken(resetToken: string) {
    return await this.prisma.user.findFirst({
      where: {
        reset_token: resetToken,
        reset_token_expiry: {
          gt: new Date(), // Token not expired
        },
      },
    })
  }

  async updatePassword(userId: number, newPassword: string) {
    // const hashedPassword = await hash(newPassword, 10)
    return await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: newPassword, // hashedPassword,
        reset_token: null,
        reset_token_expiry: null,
      },
    })
  }
  async getUserById(userId: number) {
    try {
      return await this.prisma.user.findUnique({
        where: {
          id: userId,
          is_active: true,
        },
      })
    } catch (error) {
      this.logger.error('getUserById', 'Failed to find user by ID', error)
      throw error
    }
  }

  /**
   * Get the latest active payment for a user
   */
  async getLatestActivePayment(userId: number) {
    try {
      return await this.prisma.payment.findFirst({
        where: {
          user_id: userId,
          status: 'succeeded', // Assuming SUCCEEDED is one of your PaymentStatus enum values
        },
        orderBy: {
          created_at: 'desc',
        },
      })
    } catch (error) {
      this.logger.error('getLatestActivePayment', 'Failed to get latest payment', error)
      throw error
    }
  }

  /**
   * Update user subscription status
   */
  async updateSubscriptionStatus(userId: number, hasActiveSubscription: boolean) {
    try {
      return await this.prisma.user.update({
        where: { id: userId },
        data: {
          has_active_subscription: hasActiveSubscription,
          updatedAt: new Date(),
        },
      })
    } catch (error) {
      this.logger.error('updateSubscriptionStatus', 'Failed to update subscription status', error)
      throw error
    }
  }

  /**
   * Enhanced getUserByEmail to include payment information if needed
   */
  async getUserByEmailWithPayments(user) {
    try {
      return await this.prisma.user.findMany({
        where: {
          email: user.email,
          user_type: user.user_type,
          is_active: true,
        },
        include: {
          payments: {
            where: {
              status: 'succeeded',
            },
            orderBy: {
              created_at: 'desc',
            },
            take: 1, // Get only the latest successful payment
          },
        },
      })
    } catch (error) {
      this.logger.error('getUserByEmailWithPayments', 'Failed to find user with payments', error)
      throw error
    }
  }

  /**
   * Get all payments for a user (useful for subscription history)
   */
  async getUserPayments(userId: number, limit: number = 10) {
    try {
      return await this.prisma.payment.findMany({
        where: {
          user_id: userId,
        },
        orderBy: {
          created_at: 'desc',
        },
        take: limit,
      })
    } catch (error) {
      this.logger.error('getUserPayments', 'Failed to get user payments', error)
      throw error
    }
  }

  /**
   * Check if user has any successful payments
   */
  async hasAnySuccessfulPayment(userId: number): Promise<boolean> {
    try {
      const payment = await this.prisma.payment.findFirst({
        where: {
          user_id: userId,
          status: 'succeeded',
        },
      })
      return !!payment
    } catch (error) {
      this.logger.error('hasAnySuccessfulPayment', 'Failed to check successful payments', error)
      return false
    }
  }
}
