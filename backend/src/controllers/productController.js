import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  toggleProductStatus,
  getLowStockProducts,
} from "../services/productService.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";

export const getProducts = catchAsync(async (req, res, next) => {
  const { search, category, sort, order } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 50);

  const locale = req.headers["x-locale"] || "en";

  const result = await getAllProducts({
    page,
    limit,
    search,
    category,
    sort,
    order,
    locale,
  });

  res.status(200).json(result);
});

// GET /api/products/admin — includes inactive products
export const adminGetProducts = catchAsync(async (req, res, next) => {
  const { search, category, sort, order } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 50);

  const locale = req.headers["x-locale"] || "en";

  const result = await getAllProducts({
    page,
    limit,
    search,
    category,
    sort,
    order,
    includeInactive: true,
    locale,
  });

  res.status(200).json(result);
});

export const getProduct = catchAsync(async (req, res, next) => {
  const locale = req.headers["x-locale"] || "en";
  const product = await getProductById(req.params.id, locale);

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.json(product);
});

export const createNewProduct = catchAsync(async (req, res, next) => {
  const product = await createProduct(req.body);
  res.status(201).json(product);
});

export const updateExistingProduct = catchAsync(async (req, res, next) => {
  const product = await updateProduct(req.params.id, req.body);

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.status(201).json(product);
});

export const removeProduct = catchAsync(async (req, res, next) => {
  const product = await deleteProduct(req.params.id);
  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.status(204).send();
});

// PATCH /api/products/admin/:id/status — toggle active/inactive
export const patchProductStatus = catchAsync(async (req, res, next) => {
  const product = await toggleProductStatus(req.params.id);
  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: product,
  });
});

// GET /api/products/admin/low-stock — active products running out
export const adminGetLowStock = catchAsync(async (req, res, next) => {
  const threshold = Math.max(parseInt(req.query.threshold) || 5, 0);
  const locale = req.headers["x-locale"] || "en";
  const products = await getLowStockProducts(threshold, locale);

  res.status(200).json({
    status: "success",
    data: products,
  });
});
