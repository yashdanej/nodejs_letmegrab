import { addToCartService, calcTotalService, getCartService, getUserProductsService, orderService, ordersService, paymentService, removeCartService, updateCartService, userLoginService, userRegisterService } from "../services/user.service.js";

export const userRegister = async (req, res) => {
    const service = await userRegisterService(req.body);
    console.log("service", service);
    return res.status(200).json(service);
}

export const userLogin = async (req, res) => {
    const service = await userLoginService(req.body);
    console.log("service", service);
    return res.status(200).json(service);
}

export const getUserProduct = async (req, res) => {
    const service = await getUserProductsService(req.query);
    console.log("service", service);
    return res.status(200).json(service);
}

export const getCart = async (req, res) => {
    const service = await getCartService(req.user.id);
    console.log("service", service);
    return res.status(200).json(service);
}

export const addToCart = async (req, res) => {
    const service = await addToCartService(req.user.id, req.body);
    console.log("service", service);
    return res.status(200).json(service);
}

export const updateCart = async (req, res) => {
    const service = await updateCartService(req.user.id, req.params.productId, req.body.quantity);
    console.log("service", service);
    return res.status(200).json(service);
}

export const removeCart = async (req, res) => {
    const service = await removeCartService(req.user.id, req.params.productId);
    console.log("service", service);
    return res.status(200).json(service);
}

export const calcTotal = async (req, res) => {
    console.log("in");
    const service = await calcTotalService(req.user.id, req.body.coupon_code, req.body.use_wallet_points);
    console.log("service", service);
    return res.status(200).json(service);
}

export const order = async (req, res) => {
    console.log("in");
    const service = await orderService(req.user.id, req.body.coupon_code, req.body.use_wallet_points);
    console.log("service", service);
    return res.status(200).json(service);
}

export const payment = async (req, res) => {
    console.log("in");
    const service = await paymentService(req.user.id, req.body.order_id, req.body.payment_status);
    console.log("service", service);
    return res.status(200).json(service);
}

export const orders = async (req, res) => {
    console.log("in");
    const service = await ordersService(req.user.id);
    console.log("service", service);
    return res.status(200).json(service);
}