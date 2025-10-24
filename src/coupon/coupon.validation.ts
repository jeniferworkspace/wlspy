import * as Joi from 'joi'

export enum CouponType {
  PERCENTAGE = 'percentage',
  FIXED_PRICE = 'fixed',
}

export enum CouponValidity {
  ONE_TIME = 'one_time',
  LIFE_TIME = 'life_time',
}

export const couponValidationSchema = Joi.object({
  id: Joi.number().optional(),
  code: Joi.string().required().min(1).max(50).trim().uppercase(),
  type: Joi.string()
    .valid(...Object.values(CouponType))
    .required(),
  validity: Joi.string()
    .valid(...Object.values(CouponValidity))
    .required(),
  expire_date: Joi.date().optional(),
  amount: Joi.number().precision(2).greater(0).required(),
  is_active: Joi.boolean().optional().default(true),
})

export const couponUpdateValidationSchema = Joi.object({
  id: Joi.number().required(),
  code: Joi.string().optional().min(1).max(50).trim().uppercase(),
  type: Joi.string()
    .valid(...Object.values(CouponType))
    .optional(),
  validity: Joi.string()
    .valid(...Object.values(CouponValidity))
    .optional(),
  expire_date: Joi.date().optional().min('now').allow(null),
  amount: Joi.number().precision(2).greater(0).optional(),
  is_active: Joi.boolean().optional(),
})
