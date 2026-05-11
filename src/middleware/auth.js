import jwt from "jsonwebtoken";
import { sendError } from "./globalErrorHandler.js";

export const auth = (role) => {
  return (req, res, next) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      if (!token)
        throw sendError("No token provided", "No token provided", 401);

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("decoded", decoded);
      console.log("role", role);
      
      if (decoded.role !== role)
        throw sendError("Not authorized", "Not authorized", 403);
      if(role === "user"){
          req.user = decoded;
      }else{
          req.seller = decoded;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};