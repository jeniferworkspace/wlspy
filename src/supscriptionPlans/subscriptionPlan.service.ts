import { Injectable, InternalServerErrorException, NotFoundException, ConflictException } from '@nestjs/common'
import { CustomLoggerService } from '../core/utils/logger.service'
import { PrismaService } from '../prisma.service'
import { SubscriptionPlanDto, SubscriptionPlanUpdateDto } from './dto/subscriptionPlan.dto'
import { BillingCycle } from './subscriptionPlan.validation'

interface PlanFilters {
  active?: boolean
  type?: string
}

@Injectable()
export class SubscriptionPlanService {
  private logger = this.loggerService.getLogger('SubscriptionPlans')

  constructor(
    private prisma: PrismaService,
    private loggerService: CustomLoggerService
  ) {}

  async findAllPlans(filters /* : PlanFilters = {} */) {
    try {
      const whereClause: any = {}

      if (filters.active !== undefined) {
        whereClause.is_active = filters.active
      }

      // if (filters.type) {
      //   whereClause.type = filters.type
      // }

      const plans = await this.prisma.subscriptionPlan.findMany({
        where: whereClause,
        // orderBy: [{ created_at: 'desc' }],
      })

      return {
        success: true,
        message: 'Plans retrieved successfully',
        data: plans,
        count: plans.length,
      }
    } catch (error) {
      this.logger.error('findAllPlans', 'Failed to fetch subscription plans', error)
      throw new InternalServerErrorException('Failed to fetch subscription plans')
    }
  }

  async findPopularPlans() {
    try {
      const plans = await this.prisma.subscriptionPlan.findMany({
        where: {
          is_active: true,
        },
        // orderBy: { created_at: 'desc' },
      })

      return {
        success: true,
        message: 'Popular plans retrieved successfully',
        data: plans,
        count: plans.length,
      }
    } catch (error) {
      this.logger.error('findPopularPlans', 'Failed to fetch popular plans', error)
      throw new InternalServerErrorException('Failed to fetch popular plans')
    }
  }

  async findPlanById(id: number) {
    try {
      const plan = await this.prisma.subscriptionPlan.findUnique({
        where: { id },
      })

      if (!plan) {
        return {
          success: false,
          message: `Subscription plan with ID ${id} not found`,
        }
      }

      return {
        success: true,
        message: 'Plan retrieved successfully',
        data: plan,
      }
    } catch (error) {
      this.logger.error('findPlanById', 'Failed to find plan', error)
      throw new InternalServerErrorException('Failed to find plan')
    }
  }

  // async findPlanByName(name: string) {
  //   try {
  //     const plan = await this.prisma.subscriptionPlan.findUnique({
  //       where: { name: name.trim() },
  //     })

  //     return plan
  //   } catch (error) {
  //     this.logger.error('findPlanByName', 'Failed to find plan by name', error)
  //     throw new InternalServerErrorException('Failed to find plan by name')
  //   }
  // }

  async createPlan(planData: SubscriptionPlanDto) {
    try {
      // Check if plan with same name already exists
      // const existingPlan = await this.findPlanByName(planData.name)

      /* if (existingPlan) {
        return {
          success: false,
          message: `Plan with name '${planData.name}' already exists`,
        }
      } */
      console.log(planData.features, 'planData.features')
      const plan = await this.prisma.subscriptionPlan.create({
        data: {
          name: planData.name.trim(),
          description: planData.description.trim(),
          plan_type: planData.plan_type,
          currency_code: planData.currency_code,
          billing_cycle: planData.billing_cycle,
          price: planData.price,
          duration_days: planData.duration_days,
          discount: planData.discount,
          features: planData.features,
          is_active: planData.is_active !== undefined ? planData.is_active : true,
        },
      })

      return {
        success: true,
        message: 'Plan created successfully',
        data: plan,
      }
    } catch (error) {
      this.logger.error('createPlan', 'Failed to create plan', error)
      throw new InternalServerErrorException('Failed to create plan')
    }
  }

  async updatePlan(planData: SubscriptionPlanUpdateDto, id: number) {
    try {
      // Check if plan exists
      const existingPlan = await this.findPlanById(id)
      if (!existingPlan.success) {
        return existingPlan
      }

      // Check if new name conflicts with existing plan (if name is being updated)
      // if (planData.name) {
      //   // const nameCheck = await this.findPlanByName(planData.name)
      //   if (nameCheck && nameCheck.id !== id) {
      //     return {
      //       success: false,
      //       message: `Plan with name '${planData.name}' already exists`,
      //     }
      //   }
      // }

      const updateData: any = {}

      if (planData.name !== undefined) updateData.name = planData.name.trim()
      if (planData.description !== undefined) updateData.description = planData.description.trim()
      if (planData.plan_type !== undefined) updateData.plan_type = planData.plan_type
      if (planData.billing_cycle !== undefined) updateData.billing_cycle = planData.billing_cycle
      if (planData.price !== undefined) updateData.price = planData.price
      if (planData.duration_days !== undefined) updateData.duration_days = planData.duration_days
      if (planData.features !== undefined) updateData.features = planData.features
      if (planData.is_active !== undefined) updateData.is_active = planData.is_active
      if (planData.currency_code !== undefined) updateData.currency_code = planData.currency_code
      if (planData.discount !== undefined) updateData.discount = planData.discount

      const updatedPlan = await this.prisma.subscriptionPlan.update({
        where: { id },
        data: updateData,
      })

      return {
        success: true,
        message: 'Plan updated successfully',
        data: updatedPlan,
      }
    } catch (error) {
      this.logger.error('updatePlan', 'Failed to update plan', error)
      throw new InternalServerErrorException('Failed to update plan')
    }
  }

  async deletePlan(id: number) {
    try {
      // Check if plan exists
      const existingPlan = await this.findPlanById(id)
      if (!existingPlan.success) {
        return existingPlan
      }

      await this.prisma.subscriptionPlan.delete({
        where: { id },
      })

      return {
        success: true,
        message: 'Plan deleted successfully',
      }
    } catch (error) {
      this.logger.error('deletePlan', 'Failed to delete plan', error)
      throw new InternalServerErrorException('Failed to delete plan')
    }
  }

  async togglePlanStatus(id: number) {
    try {
      const existingPlan = await this.findPlanById(id)
      if (!existingPlan.success) {
        return existingPlan
      }

      const updatedPlan = await this.prisma.subscriptionPlan.update({
        where: { id },
        data: {
          is_active: !existingPlan.data.is_active,
        },
      })

      return {
        success: true,
        message: `Plan ${updatedPlan.is_active ? 'activated' : 'deactivated'} successfully`,
        data: updatedPlan,
      }
    } catch (error) {
      this.logger.error('togglePlanStatus', 'Failed to toggle plan status', error)
      throw new InternalServerErrorException('Failed to toggle plan status')
    }
  }

  /*  async togglePopularStatus(id: number) {
    try {
      const existingPlan = await this.findPlanById(id)
      if (!existingPlan.success) {
        return existingPlan
      }

      const updatedPlan = await this.prisma.subscriptionPlan.update({
        where: { id },
        data: {
          is_popular: !existingPlan.data.is_popular,
        },
      })

      return {
        success: true,
        message: `Plan ${updatedPlan.is_popular ? 'marked as popular' : 'unmarked as popular'} successfully`,
        data: updatedPlan,
      }
    } catch (error) {
      this.logger.error('togglePopularStatus', 'Failed to toggle popular status', error)
      throw new InternalServerErrorException('Failed to toggle popular status')
    }
  } */

  async getPlansByBillingCycle(billingCycle: BillingCycle) {
    try {
      const plans = await this.prisma.subscriptionPlan.findMany({
        where: {
          billing_cycle: billingCycle,
          is_active: true,
        },
        orderBy: { price: 'asc' },
      })

      return {
        success: true,
        message: `${billingCycle} plans retrieved successfully`,
        data: plans,
        count: plans.length,
      }
    } catch (error) {
      this.logger.error('getPlansByBillingCycle', 'Failed to get plans by billing cycle', error)
      throw new InternalServerErrorException('Failed to get plans by billing cycle')
    }
  }
}
