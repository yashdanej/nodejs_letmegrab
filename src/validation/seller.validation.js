import Joi from "joi";

export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(20).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  shop_name: Joi.string().min(2).max(150).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const addProductSchema = Joi.object({
  name: Joi.string().min(2).max(200).required(),
  description: Joi.string().optional().allow(''),
  price: Joi.number().positive().required(),
  stock: Joi.number().min(0).required(),
  category: Joi.string().optional().allow(''),
});

export const updateProductSchema = Joi.object({
  name: Joi.string().min(2).max(200).optional(),
  description: Joi.string().optional().allow(''),
  price: Joi.number().positive().optional(),
  stock: Joi.number().min(0).optional(),
  category: Joi.string().optional().allow(''),
});

export const getProductsSchema = Joi.object({
  page: Joi.number().optional(),
  limit: Joi.number().optional(),
});

export const productIdSchema = Joi.object({
   id: Joi.number().integer().positive().required(),
});
