import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ENV } from "../utils/env.js";
import { sendError } from "../middleware/globalErrorHandler.js";

export const sellerRegistrationService = async ({
  name,
  email,
  password,
  shop_name,
}) => {
  const [existing] = await db.query(`select id from sellers where email = ?`, [
    email,
  ]);
  console.log("existing", existing);
  if (existing.length) {
    throw sendError("Email already exists", "Email already exists", 409);
  }

  const hash = await bcrypt.hash(password, 10);
  await db.query(
    `insert into sellers(name, email, password, shop_name) values(?,?,?,?)`,
    [name, email, hash, shop_name],
  );
  return {
    success: true,
    message: "Seller registered successfully",
  };
};

export const sellerLoginService = async ({ email, password }) => {
  const [user] = await db.query(`select * from sellers where email = ?`, [
    email,
  ]);
  console.log("user", user);
  if (!user.length) {
    throw sendError(
      "This mail is not registered",
      "This mail is not registered",
      401,
    );
  }
  const verify = await bcrypt.compare(password, user[0].password);
  if (!verify) {
    throw sendError(
      "Invalid email or password",
      "Invalid email or password",
      401,
    );
  }
  const token = jwt.sign({ id: user[0].id, role: "seller" }, ENV.JWT_SECRET, {
    expiresIn: "7d",
  });
  return {
    success: true,
    message: "Logged in successfully",
    token,
    seller: {
      id: user[0].id,
      name: user[0].name,
      email: user[0].email,
      shop_name: user[0].shop_name,
    },
  };
};

export const addProductService = async (sellerId, data) => {
  const { name, description, price, stock, category } = data;
  const [product] = await db.query(
    `insert into products (seller_id, name, description, price, stock, category) values (?,?,?,?,?,?)`,
    [sellerId, name, description || null, price, stock, category || null],
  );
  return {
    success: true,
    message: "Product added",
    product_id: product.insertId,
  };
};

export const getProductsService = async (
  sellerId,
  { page = 1, limit = 10 },
) => {
  const offset = (Number(page) - 1) * Number(limit);
  const [products] = await db.query(
    `select * from products where seller_id = ? order by created_at desc LIMIT ? OFFSET ?`,
    [sellerId, Number(limit), offset],
  );
  console.log("products", products);
  
  return {
    success: true,
    message: "Products fetched successfully",
    data: products
  };
};

export const getSignleProductsService = async (
  sellerId, productId
) => {
  const [product] = await db.query(
    `select * from products where seller_id = ? and id = ?`,
    [sellerId, productId],
  );
  console.log("product", product);
  return {
    success: true,
    message: "Product fetched successfully",
    data: product
  };
};

export const deleteProductService = async (
  sellerId,
  productId
) => {

  const [product] = await db.query(
    `delete from products 
     where seller_id = ? and id = ?`,
    [sellerId, productId]
  );

  if (product.affectedRows === 0) {
    throw sendError("Product not found", "Product not found", 404);
  }

  return {
    success: true,
    message: "Product deleted successfully",
  };
};

export const updateProductService = async (sellerId, productId, data) => {
    const [product] = await db.query(`select id from products where id = ? and seller_id = ?`, [productId, sellerId]);
    console.log("product", product);
    
    if(!product.length){
        throw sendError("Product not found", "Product not dound", 404);
    }
    const fields = Object.keys(data).map((ele) => `${ele} = ?`).join(", ");
    console.log("fields", fields);
    console.log("Object.values(data)", Object.values(data));
    console.log("...Object.values(data)", ...Object.values(data));
    
    await db.query(`update products set ${fields} where id = ?`, [
        ...Object.values(data),
        productId
    ]);
    return {
        success: true,
        message: "Product updated successfully"
    }
}

export const getLowStockService = async (sellerId) => {
  const [products] = await db.query(
    "select id, name, stock, category FROM products WHERE seller_id = ? and stock <= 10 order by stock",
    [sellerId],
  );
  return {
    success: true,
    message: "Low stock",
    data: {
        dount: products.length,
        products
    }
  }
};