import * as Joi from 'joi'

enum UserType {
  WLSPY = 'wlspy',
  AFFILIATE = 'affiliate',
}

export const userValidationSchema = Joi.object({
  id: Joi.number().optional().allow(null),

  first_name: Joi.string().required().min(1).max(100).trim(),
  last_name: Joi.string().required().min(1).max(100).trim(),

  email: Joi.when('id', {
    is: Joi.exist(),
    then: Joi.string().email().optional().min(5).max(255).lowercase().trim().allow('', null),
    otherwise: Joi.string().email().required().min(5).max(255).lowercase().trim(),
  }),
  profile_image: Joi.string().optional().allow(null), //
  password: Joi.when('id', {
    is: Joi.exist(),
    then: Joi.string().optional().max(30).allow('', null),
    otherwise: Joi.string().required().max(30),
  }),

  business_name: Joi.string().optional().max(200).trim().allow('', null),

  user_type: Joi.string()
    .valid(...Object.values(UserType))
    .required(),

  // Address fields - conditionally required based on user_type
  street: Joi.when('user_type', {
    is: UserType.AFFILIATE,
    then: Joi.string().required().min(1).max(255).trim(),
    otherwise: Joi.string().optional().max(255).trim().allow('', null),
  }),

  house_number: Joi.when('user_type', {
    is: UserType.AFFILIATE,
    then: Joi.string().required().min(1).max(20).trim(),
    otherwise: Joi.string().optional().max(20).trim().allow('', null),
  }),

  zip_code: Joi.when('user_type', {
    is: Joi.valid(UserType.WLSPY, UserType.AFFILIATE),
    then: Joi.string().required().min(3).max(20).trim(),
    otherwise: Joi.string().optional().max(20).trim().allow('', null),
  }),

  state: Joi.when('user_type', {
    is: UserType.AFFILIATE,
    then: Joi.string().required().min(1).max(100).trim(),
    otherwise: Joi.string().optional().max(100).trim().allow('', null),
  }),

  country: Joi.when('user_type', {
    is: Joi.valid(UserType.WLSPY, UserType.AFFILIATE),
    then: Joi.string().required().min(2).max(100).trim(),
    otherwise: Joi.string().optional().max(100).trim().allow('', null),
  }),

  address: Joi.when('user_type', {
    is: UserType.WLSPY,
    then: Joi.string().required().min(1).max(500).trim(),
    otherwise: Joi.string().optional().max(500).trim().allow('', null),
  }),

  // Optional fields with length validation - allow empty strings and null
  company_reg_number: Joi.string().optional().max(50).trim().allow('', null),
  tax_number: Joi.string().optional().max(50).trim().allow('', null),
  affiliate_code: Joi.string().optional().allow('', null),
  iban: Joi.string().optional().min(3).max(34).alphanum().uppercase().trim().allow('', null),
  coupon_code: Joi.string().optional().max(50).trim().allow('', null),

  // IP addresses - allow empty strings and null
  ip_address1: Joi.string().optional().ip().allow('', null),
  ip_address2: Joi.string().optional().ip().allow('', null),
  ip_address3: Joi.string().optional().ip().allow('', null),

  // Revenue
  revenue: Joi.number().precision(2).min(0).optional().default(0.0).allow(null),
})
