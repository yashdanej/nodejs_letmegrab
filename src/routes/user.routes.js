import express from "express";
import { validate } from "../middleware/validate.js";
import {
    addToCartValidation,
  idValidation,
  loginValidation,
  paginationSchema,
  paymentValidation,
  placeOrderValidation,
  registerValidation,
  updateCartValidation,
} from "../validation/user.validation.js";
import { addToCart, calcTotal, getCart, getUserProduct, order, orders, payment, removeCart, updateCart, userLogin, userRegister } from "../controllers/user.controller.js";
import { auth } from "../middleware/auth.js";
import { authRateLimit } from "../middleware/ratelimit.js";
const userRouter = express.Router();

userRouter.post("/register", authRateLimit, validate(registerValidation), userRegister);
userRouter.post("/login", authRateLimit, validate(loginValidation), userLogin);
userRouter.get("/products", validate(paginationSchema, "query"), getUserProduct);
userRouter.get("/cart", auth('user'), getCart);
userRouter.post("/cart", auth('user'), validate(addToCartValidation), addToCart);
userRouter.put("/cart/:productId", auth('user'), validate(updateCartValidation), validate(idValidation, "params"), updateCart);
userRouter.delete("/cart/:productId", auth('user'), validate(idValidation, "params"), removeCart);
userRouter.post("/orders/calculate", auth('user'), validate(placeOrderValidation), calcTotal);
userRouter.post("/order", auth('user'), validate(placeOrderValidation), order);
userRouter.post("/order/pay", auth('user'), validate(paymentValidation), payment);
userRouter.get("/orders", auth('user'), orders);

export default userRouter;
