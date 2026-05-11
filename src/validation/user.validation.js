import Joi from "joi";

export const registerValidation = Joi.object({
  name: Joi.string().min(2).max(20).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const loginValidation = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const addToCartValidation = Joi.object({
  product_id: Joi.number().required(),
  quantity: Joi.number().min(1).required(),
});

export const updateCartValidation = Joi.object({
  quantity: Joi.number().min(1).required(),
});

export const idValidation = Joi.object({
  productId: Joi.number().integer().positive().required(),
});

export const placeOrderValidation = Joi.object({
  coupon_code: Joi.string().optional(),
  use_wallet_points: Joi.boolean().default(false),
});

export const paymentValidation = Joi.object({
  order_id: Joi.number().required(),
  payment_status: Joi.string().valid('success', 'failure').required(),
});

export const paginationSchema = Joi.object({
  category: Joi.string().optional().allow(''),
  search: Joi.string().optional().allow(''),
  page: Joi.number().optional(),
  limit: Joi.number().optional(),
});