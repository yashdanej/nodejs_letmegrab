import { addProductService, deleteProductService, getLowStockService, getProductsService, getSignleProductsService, sellerLoginService, sellerRegistrationService, updateProductService } from "../services/seller.service.js";

export const sellerRegister = async (req, res) => {
    const service = await sellerRegistrationService(req.body);
    console.log("service", service);
    return res.status(201).json(service);
}

export const sellerLogin = async (req, res) => {
    const service = await sellerLoginService(req.body);
    console.log("service", service);
    return res.status(200).json(service);
}

export const addProduct = async (req, res) => {
    const service = await addProductService(req.seller.id, req.body);
    console.log("service", service);
    return res.status(200).json(service);
}

export const getProducts = async (req, res) => {
    const service = await getProductsService(req.seller.id, req.query);
    console.log("service", service);
    return res.status(200).json(service);
}

export const getSingleProduct = async (req, res) => {
    console.log("req.params.id", req.params.id);
    
    const service = await getSignleProductsService(req.seller.id, req.params.id);
    console.log("service", service);
    return res.status(200).json(service);
}

export const updateProduct = async (req, res) => {
    const service = await updateProductService(req.seller.id, req.params.id, req.body);
    console.log("service", service);
    return res.status(200).json(service);
}

export const getLowStock = async (req, res) => {
    const service = await getLowStockService(req.seller.id);
    console.log("service", service);
    return res.status(200).json(service);
}

export const deleteProduct = async (req, res) => {
    const service = await deleteProductService(req.seller.id, req.params.id);
    console.log("service", service);
    return res.status(200).json(service);
}