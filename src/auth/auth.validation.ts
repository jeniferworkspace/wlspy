import * as Joi from 'joi'

enum UserType {
  WLSPY = 'wlspy',
  AFFILIATE = 'affiliate',
}

export const authValidationSchema = Joi.object({
  email: Joi.string().email().required().min(5).max(255).lowercase().trim(),
  password: Joi.string().required(),
  user_type: Joi.string()
    .valid(...Object.values(UserType))
    .required(),
})
export const forgotPasswordValidationSchema = Joi.object({
  email: Joi.string().email().required().min(5).max(255).lowercase().trim(),
  user_type: Joi.string()
    .valid(...Object.values(UserType))
    .required(),
})
export const contactUsValidationSchema = Joi.object({
  name: Joi.string().required().min(2).max(255).lowercase().trim(),
  email: Joi.string().email().required().lowercase().trim(),
  message: Joi.string().required().min(5).lowercase().trim(),
  subject: Joi.optional(),
})
export const resetPasswordValidationSchema = Joi.object({
  token: Joi.string().required().min(10).max(255),
  password: Joi.string()
    .required()
    .min(8)
    .max(100)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .message(
      'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
    ),
  confirmPassword: Joi.string()
    .required()
    .valid(Joi.ref('password'))
    .messages({ 'any.only': 'Passwords do not match' }),
})
