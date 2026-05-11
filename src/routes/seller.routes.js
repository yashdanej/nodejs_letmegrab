import express from "express";
import { validate } from "../middleware/validate.js";
import {
  addProduct,
  deleteProduct,
  getLowStock,
  getProducts,
  getSingleProduct,
  sellerLogin,
  sellerRegister,
  updateProduct,
} from "../controllers/seller.controller.js";
import {
  addProductSchema,
  getProductsSchema,
  loginSchema,
  productIdSchema,
  registerSchema,
  updateProductSchema,
} from "../validation/seller.validation.js";
import { auth } from "../middleware/auth.js";
import { authRateLimit } from "../middleware/ratelimit.js";
const sellerRouter = express.Router();

sellerRouter.post("/register", authRateLimit, validate(registerSchema), sellerRegister);
sellerRouter.post("/login", authRateLimit, validate(loginSchema), sellerLogin);
sellerRouter.post(
  "/product",
  auth("seller"),
  validate(addProductSchema),
  addProduct,
);
sellerRouter.get(
  "/products",
  auth("seller"),
  validate(getProductsSchema, "query"),
  getProducts,
);
sellerRouter.get(
  "/product/:id",
  auth("seller"),
  validate(productIdSchema, "params"),
  getSingleProduct,
);
sellerRouter.delete(
  "/product/:id",
  auth("seller"),
  validate(productIdSchema, "params"),
  deleteProduct,
);
sellerRouter.patch(
  "/product/update/:id",
  auth("seller"),
  validate(updateProductSchema),
  validate(productIdSchema, "params"),
  updateProduct
);
sellerRouter.get("/products/low-stock", auth("seller"), getLowStock);

export default sellerRouter;
