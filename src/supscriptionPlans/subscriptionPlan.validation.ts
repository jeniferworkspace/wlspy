import * as Joi from 'joi'

export enum PlanType {
  BASIC = 'normal',
  PREMIUM = 'special_offer',
  ENTERPRISE = 'most_chosen',
}

export enum BillingCycle {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  ANNUAL = 'annual',
  DAYS = 'days',
}

export const subscriptionPlanValidationSchema = Joi.object({
  id: Joi.number().optional(),
  name: Joi.string().required().min(1).max(100).trim(),
  description: Joi.string().required().min(1).max(500).trim(),
  currency_code: Joi.string().required().min(1).max(500).trim(),
  plan_type: Joi.string()
    .valid(...Object.values(PlanType))
    .required(),
  billing_cycle: Joi.string()
    .valid(...Object.values(BillingCycle))
    .required(),
  price: Joi.number().precision(2).min(0).required(),
  discount: Joi.number().precision(2).min(0).optional(),
  duration_days: Joi.number().integer().min(1).required(),
  features: Joi.optional(),
  is_active: Joi.boolean().optional().default(true),
})

export const subscriptionPlanUpdateValidationSchema = Joi.object({
  id: Joi.number().required(),
  name: Joi.string().optional().min(1).max(100).trim(),
  description: Joi.string().optional().min(1).max(500).trim(),
  plan_type: Joi.string()
    .valid(...Object.values(PlanType))
    .optional(),
  billing_cycle: Joi.string()
    .valid(...Object.values(BillingCycle))
    .optional(),
  currency_code: Joi.string().required().min(1).max(500).trim(),
  price: Joi.number().precision(2).min(0).optional(),
  discount: Joi.number().precision(2).min(0).optional(),
  duration_days: Joi.number().integer().min(1).optional(),
  features: Joi.optional(),
  is_active: Joi.boolean().optional(),
})
