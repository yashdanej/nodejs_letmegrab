import db from "../config/db.js";
import { sendError } from "../middleware/globalErrorHandler.js";
import bcrypt from "bcryptjs";
import { ENV } from "../utils/env.js";
import jwt from "jsonwebtoken";
import { getCart } from "../controllers/user.controller.js";

export const userRegisterService = async ({ name, email, password }) => {
  const [existing] = await db.query(`select id from users where email = ?`, [
    email,
  ]);

  if (existing.length) {
    throw sendError(
      "Email already registered",
      "Email already registered",
      409,
    );
  }

  const hash = await bcrypt.hash(password, 10);

  const [user] = await db.query(
    `insert into users(name, email, password, wallet_points) 
     values(?,?,?,?)`,
    [name, email, hash, 100],
  );

  const [coupon] = await db.query(`select id from coupons where code = ?`, [
    "WELCOME10",
  ]);

  if (coupon.length) {
    await db.query(
      `insert into user_coupons(user_id, coupon_id) values(?, ?)`,
      [user.insertId, coupon[0].id],
    );
  }

  return {
    success: true,
    message:
      "user registration successful, also buddy i have added 100 wallet points added and WELCOME10 coupon assigned",
  };
};

export const userLoginService = async ({ email, password }) => {
  const [user] = await db.query("select * from users where email = ?", [email]);
  if (!user.length)
    throw sendError(
      "This email is not registered",
      "This email is not registered",
      401,
    );

  const valid = await bcrypt.compare(password, user[0].password);
  console.log("valid", valid);
  if (!valid)
    throw sendError(
      "Invalid email or password",
      "Invalid email or password",
      401,
    );

  const token = jwt.sign({ id: user[0].id, role: "user" }, ENV.JWT_SECRET, {
    expiresIn: "7d",
  });
  return {
    success: true,
    message: "User logged in successfully",
    token,
    user: {
      id: user[0].id,
      name: user[0].name,
      email: user[0].email,
      wallet_points: user[0].wallet_points,
    },
  };
};

export const getUserProductsService = async ({
  category,
  search,
  page = 1,
  limit = 10,
}) => {
  let q = `select p.*, s.shop_name from products p join sellers s on p.seller_id = s.id where 1=1`;
  const params = [];
  if (category) {
    q += ` and p.category = ?`;
    params.push(category);
  }
  console.log("q", q);
  console.log("params", params);

  if (search) {
    q += ` and p.name like ?`;
    params.push(`%${search}%`);
  }
  q += " order by p.created_at desc limit ? offset ?";

  params.push(Number(limit), (Number(page) - 1) * Number(limit));

  console.log("q", q);
  console.log("params", params);

  const [products] = await db.query(q, params);
  return {
    success: true,
    message: "Products fetched successfully",
    data: products,
  };
};

export const getCartService = async (userId) => {
  const [cart] = await db.query(
    `select c.id, c.quantity, p.id as product_id, p.name, p.price, (p.price * c.quantity) as item_total from cart c join products p on c.product_id = p.id where c.user_id = ?`,
    [userId],
  );
  console.log("cart", cart);
  const subTotal = cart.reduce((acc, ele) => acc + Number(ele.item_total), 0);
  return {
    success: true,
    message: "Cart items fetched successfully",
    data: {
      cart,
      subTotal,
    },
  };
};

export const addToCartService = async (userId, { product_id, quantity }) => {
  const [product] = await db.query(`select * from products where id = ?`, [
    product_id,
  ]);
  console.log("product", product);
  if (!product.length)
    throw sendError("Product not found", "Product not found", 404);
  if (product[0].stock < quantity)
    throw sendError("Not enough stock", "Not enough stock", 400);

  await db.query(
    `insert into cart (user_id, product_id, quantity) values(?, ?, ?) on duplicate key update quantity = ?`,
    [userId, product_id, quantity, quantity],
  );

  return {
    success: true,
    message: "Added to cart",
  };
};

export const updateCartService = async (userId, productId, quantity) => {
  const [item] = await db.query(
    `select * from cart where user_id = ? and product_id = ?`,
    [userId, productId],
  );
  console.log("item", item);
  if (!item.length)
    throw sendError(
      "This item is not in cart",
      "This item is not in cart",
      404,
    );

  const [product] = await db.query(`select stock from products where id = ?`, [
    productId,
  ]);
  console.log("product", product);
  if (product[0].stock < quantity)
    throw sendError("Not enough stock", "Not enough stock", 400);

  await db.query(
    `update cart set quantity = ? where user_id = ? and product_id = ?`,
    [quantity, userId, productId],
  );
  return {
    success: true,
    message: "Cart updated",
  };
};

export const removeCartService = async (userId, productId) => {
  await db.query("delete from cart where user_id = ? and product_id = ?", [
    userId,
    productId,
  ]);
  return {
    success: true,
    message: "Item removed",
  };
};

export const calcTotalService = async (userId, couponCode, useWalletPoints) => {
  console.log("lol");

  const cartData = await getCartService(userId);
  const cart = cartData.data.cart;
  const subtotal = cartData.data.subTotal;

  if (!cart.length) throw sendError("Cart is empty", 400);

  let discountAmount = 0;
  let couponId = null;

  if (couponCode) {
    const [code] = await db.query(
      `
        select c.id, c.discount_percent from coupons c
        join user_coupons uc on uc.coupon_id = c.id
        where c.code = ? and uc.user_id = ? and uc.is_used = 0 and c.is_active = 1
    `,
      [couponCode, userId],
    );
    console.log("code", code);
    if (!code.length)
      throw sendError(
        "already used coupon or invalid",
        "already used coupon or invalid",
        400,
      );
    couponId = code[0].id;
    discountAmount = Number(
      ((subtotal * code[0].discount_percent) / 100).toFixed(2),
    );
  }
  console.log("couponId", couponId);
  console.log("discountAmount", discountAmount);

  let walletDiscount = 0;
  let walletPointsUsed = 0;

  if (useWalletPoints) {
    const [user] = await db.query(
      `select wallet_points from users where id = ?`,
      [userId],
    );
    const totalWithCouponDiscount = subtotal - discountAmount;
    walletPointsUsed = Math.min(
      user[0].wallet_points,
      Math.floor(totalWithCouponDiscount),
    );
    walletDiscount = walletPointsUsed;
  }

  const total = Number((subtotal - discountAmount - walletDiscount).toFixed(2));
  console.log("total", total);
  return {
    success: true,
    message: "Total",
    data: {
      cart,
      subtotal,
      discountAmount,
      walletPointsUsed,
      walletDiscount,
      total,
      couponId,
    },
  };
};

export const orderService = async (userId, couponCode, useWalletPoints) => {
  const cal = await calcTotalService(userId, couponCode, useWalletPoints);
  const calc = cal.data;
  const items = cal.data.cart;
  const con = await db.getConnection();
  console.log("cal", cal);

  try {
    await con.beginTransaction();
    for (const item of items) {
      const [p] = await con.query(
        `select stock from products where id = ? for update`,
        [item.product_id],
      );
      if (p[0].stock < item.quantity) {
        throw sendError(
          `buddy insufficient stock of ${item.name}`,
          `buddy insufficient stock of ${item.name}`,
          400,
        );
      }
    }

    const [order] = await con.query(
      `insert into orders (user_id, coupon_id, subtotal, discount_amount, wallet_points_used, wallet_discount, total_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        calc.couponId,
        calc.subtotal,
        calc.discountAmount,
        calc.walletPointsUsed,
        calc.walletDiscount,
        calc.total,
      ],
    );

    for (const item of items) {
      await con.query(
        `insert into order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`,
        [order.insertId, item.product_id, item.quantity, item.price],
      );
      await con.query(`update products set stock=stock - ? where id = ?`, [
        item.quantity,
        item.product_id,
      ]);
    }

    if (calc.walletPointsUsed > 0) {
      await con.query(
        `update users set wallet_points = wallet_points - ? WHERE id = ?`,
        [calc.walletPointsUsed, userId],
      );
    }

    if (calc.couponId) {
      await con.query(
        `update user_coupons set is_used = 1 where user_id = ? and coupon_id = ?`,
        [userId, calc.couponId],
      );
    }

    await con.query("delete from cart where user_id = ?", [userId]);
    await con.commit();

    return {
      success: true,
      message: "Order placed",
    };
  } catch (error) {
    await con.rollback();
    throw sendError("place order error", error, 500);
  } finally {
    con.release();
  }
};

export const paymentService = async (userId, orderId, paymentStatus) => {
  const [order] = await db.query(
    `select * from orders where id = ? and user_id = ?`,
    [orderId, userId],
  );
  console.log("order", order);
  if (!order.length) {
    throw sendError("Order not found", "Order not found", 404);
  }
  if (order[0].payment_status !== "pending") {
    throw sendError("Payment already processed", 400);
  }
  await db.query(`update orders set payment_status = ? where id = ?`, [
    paymentStatus,
    orderId,
  ]);

  console.log("paymentStatus", paymentStatus);

  if (paymentStatus === "failure") {
    const [items] = await db.query(
      `select * from order_items where order_id = ?`,
      [orderId],
    );

    for (const item of items) {
      await db.query(`update products set stock = stock + ? where id = ?`, [
        item.quantity,
        item.product_id,
      ]);
    }
    console.log("order", order);
    if (order[0].wallet_points_used > 0) {
      await db.query(
        "update users SET wallet_points = wallet_points + ? where id = ?",
        [order[0].wallet_points_used, userId],
      );
    }

    if (order[0].coupon_id) {
      await db.query(
        "update user_coupons set is_used = 0 where user_id = ? and coupon_id = ?",
        [userId, order[0].coupon_id],
      );
    }

    await db.query(
      `update orders set order_status = 'cancelled' where id = ?`,
      [orderId],
    );
  }
  return {
    success: true,
    message: `Payment ${paymentStatus}`,
    order_id: orderId,
  };
};

export const ordersService = async (userId) => {
  const [orders] = await db.query(
    `
    select 
      o.*,
      p.name as product_name,
      oi.quantity

    from orders o

    join order_items oi
      on o.id = oi.order_id

    join products p
      on oi.product_id = p.id

    where o.user_id = ?

    order by o.created_at desc
    `,
    [userId]
  );
  console.log("orders", orders);
  const o = [];
  orders.forEach((ele) => {
    if(o.length < 1){
        o.push({
            id: ele.id,
            user_id: ele.user_id,
            coupon_id: ele.coupon_id,
            discount_amount: ele.discount_amount,
            wallet_points_used: ele.wallet_points_used,
            wallet_discount: ele.wallet_discount,
            total_amount: ele.total_amount,
            payment_status: ele.payment_status,
            order_status: ele.order_status,
            product: `${ele.product_name} -> ${ele.quantity}`
        });
    }else{
        const f = o.find(i => i.id == ele.id)
        console.log("f", f);
        if(f){
            f.product = `${f.product}, ${ele.product_name} -> ${ele.quantity}`
        }else{
            o.push({
            id: ele.id,
            user_id: ele.user_id,
            coupon_id: ele.coupon_id,
            discount_amount: ele.discount_amount,
            wallet_points_used: ele.wallet_points_used,
            wallet_discount: ele.wallet_discount,
            total_amount: ele.total_amount,
            payment_status: ele.payment_status,
            order_status: ele.order_status,
            product: `${ele.product_name} -> ${ele.quantity}`
        });
        }
    }
  });
  console.log("o", o);
  
  return {
    success: true,
    message: "Orders fetched successfully",
    orders: o
  };
};