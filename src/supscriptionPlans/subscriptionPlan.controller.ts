import { Body, Controller, Delete, Get, Param, Post, Put, UsePipes, Query } from '@nestjs/common'
import { SubscriptionPlanService } from './subscriptionPlan.service'
import { SubscriptionPlanDto, SubscriptionPlanUpdateDto } from './dto/subscriptionPlan.dto'
import { JoiValidationPipe } from '../core/pipes/validation/validation.pipe'
import { subscriptionPlanValidationSchema, subscriptionPlanUpdateValidationSchema } from './subscriptionPlan.validation'
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger'
import { Public } from 'src/core/decorators/public.decorator'
// import { Roles } from '../core/decorators/role.decorator'
// import { Role } from '../core/utils/roles'

@ApiTags('subscription-plan')
@Controller('api/v1/subscription_plan')
export class SubscriptionPlanController {
  constructor(private subscriptionPlanService: SubscriptionPlanService) {}
  @Public()
  @Get('/')
  @ApiOperation({ summary: 'Get all subscription plans' })
  @ApiResponse({ status: 200, description: 'List of subscription plans' })
  @ApiQuery({ name: 'active', required: false, type: Boolean, description: 'Filter by active status' })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: ['basic', 'premium', 'enterprise', 'trial'],
    description: 'Filter by plan type',
  })
  getAllSubscriptionPlans(@Query('active') active?: string /*  @Query('plan_type') plan_type?: string */) {
    const filters = {
      active: active ? active === 'true' : undefined,
      // plan_type: plan_type || undefined,
    }
    return this.subscriptionPlanService.findAllPlans(filters)
  }

  @Get('/popular')
  @ApiOperation({ summary: 'Get popular subscription plans' })
  @ApiResponse({ status: 200, description: 'List of popular subscription plans' })
  getPopularPlans() {
    return this.subscriptionPlanService.findPopularPlans()
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get subscription plan by ID' })
  @ApiResponse({ status: 200, description: 'Subscription plan details' })
  @ApiResponse({ status: 404, description: 'Plan not found' })
  getPlanById(@Param('id') id: number) {
    return this.subscriptionPlanService.findPlanById(Number(id))
  }

  @Public()
  @Post('/')
  // @UsePipes(new JoiValidationPipe(subscriptionPlanValidationSchema))
  @ApiOperation({ summary: 'Create a new subscription plan' })
  @ApiResponse({ status: 201, description: 'Plan created successfully' })
  @ApiResponse({ status: 409, description: 'Plan with this name already exists' })
  // @Roles(Role.admin)
  createPlan(@Body() plan: SubscriptionPlanDto) {
    return this.subscriptionPlanService.createPlan(plan)
  }

  @Put('/:id')
  // @UsePipes(new JoiValidationPipe(subscriptionPlanUpdateValidationSchema))
  @ApiOperation({ summary: 'Update subscription plan' })
  @ApiResponse({ status: 200, description: 'Plan updated successfully' })
  @ApiResponse({ status: 404, description: 'Plan not found' })
  // @Roles(Role.admin)
  updatePlan(@Body() plan: SubscriptionPlanUpdateDto, @Param('id') id: number) {
    return this.subscriptionPlanService.updatePlan(plan, Number(id))
  }

  @Delete('/delete/:id')
  @ApiOperation({ summary: 'Delete subscription plan' })
  @ApiResponse({ status: 200, description: 'Plan deleted successfully' })
  @ApiResponse({ status: 404, description: 'Plan not found' })
  // @Roles(Role.admin)
  deletePlan(@Param('id') id: number) {
    return this.subscriptionPlanService.deletePlan(Number(id))
  }

  @Put('/:id/toggle_status')
  @ApiOperation({ summary: 'Toggle plan active status' })
  @ApiResponse({ status: 200, description: 'Plan status updated successfully' })
  // @Roles(Role.admin)
  togglePlanStatus(@Param('id') id: number) {
    return this.subscriptionPlanService.togglePlanStatus(Number(id))
  }

  /*  @Put('/:id/toggle_popular')
  @ApiOperation({ summary: 'Toggle plan popular status' })
  @ApiResponse({ status: 200, description: 'Plan popular status updated successfully' })
  // @Roles(Role.admin)
  togglePopularStatus(@Param('id') id: number) {
    return this.subscriptionPlanService.togglePopularStatus(Number(id))
  } */
}
