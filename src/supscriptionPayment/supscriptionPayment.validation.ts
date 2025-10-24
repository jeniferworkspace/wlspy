import * as Joi from 'joi'

export enum PlanType {
  BASIC = 'basic',
  PREMIUM = 'premium',
  ENTERPRISE = 'enterprise',
  TRIAL = 'trial',
}

export enum BillingCycle {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  ANNUAL = 'annual',
  WEEKLY = 'weekly',
  LIFETIME = 'lifetime',
}

export const subscriptionPlanValidationSchema = Joi.object({
  id: Joi.number().optional(),
  name: Joi.string().required().min(1).max(100).trim(),
  description: Joi.string().required().min(1).max(500).trim(),
  currency: Joi.string().optional().min(1).max(100).trim(),
  plan_type: Joi.string()
    .valid(...Object.values(PlanType))
    .required(),
  billing_cycle: Joi.string()
    .valid(...Object.values(BillingCycle))
    .required(),
  price: Joi.number().precision(2).min(0).required(),
  discount: Joi.number().precision(2).min(0).required(),
  duration_days: Joi.number().integer().min(1).required(),
  features: Joi.array().items(Joi.string().trim()).optional().default([]),
  is_active: Joi.boolean().optional().default(true),
})

export const subscriptionPlanUpdateValidationSchema = Joi.object({
  id: Joi.number().required(),
  name: Joi.string().optional().min(1).max(100).trim(),
  currency: Joi.string().optional().min(1).max(100).trim(),
  description: Joi.string().optional().min(1).max(500).trim(),
  plan_type: Joi.string()
    .valid(...Object.values(PlanType))
    .optional(),
  billing_cycle: Joi.string()
    .valid(...Object.values(BillingCycle))
    .optional(),
  price: Joi.number().precision(2).min(0).optional(),
  discount: Joi.number().precision(2).min(0).optional(),
  duration_days: Joi.number().integer().min(1).optional(),
  features: Joi.array().items(Joi.string().trim()).optional(),
  is_active: Joi.boolean().optional(),
})
