import { Router } from "express";
import type { Request } from "express";
import { productsRepository } from "../repository/products.repository.js";
import validate from "../middleware/validate.js";
import { upload } from "../middleware/upload.js";
import {
  getManyProductsInputSchema,
  createProductInputSchema,
  updateProductInputSchema,
} from "../schemas/products.schema.js";
import { formatSuccess, formatError } from "../middleware/format-result.js";

export const productsRouter = Router();

productsRouter.get(
  "/",
  validate(getManyProductsInputSchema, "query"),
  async (request, response) => {
    const q = (request as Request & {
      validatedQuery: {
        category?: "electronics" | "clothing" | "food" | "other";
        minPrice?: number;
        maxPrice?: number;
        page: number;
        limit: number;
      };
    }).validatedQuery;

    const { data, total } = await productsRepository.findMany(q);
    const pages = Math.ceil(total / q.limit);

    formatSuccess(
      response,
      { data, total, page: q.page, limit: q.limit, pages },
      "200",
    );
  },
);

productsRouter.get("/:id", async (request, response) => {
  const id = Number(request.params["id"]);
  if (!Number.isInteger(id) || id <= 0) {
    formatError(response, "Invalid product id", "400");
    return;
  }

  const product = await productsRepository.findById(id);
  if (!product) {
    formatError(response, "Product not found", "404");
    return;
  }

  formatSuccess(response, product, "200");
});

productsRouter.post(
  "/",
  upload.single("image"),
  validate(createProductInputSchema, "body"),
  async (request, response) => {
    const body = request.body as {
      accountEmail: string;
      name: string;
      price: number;
      category: string;
      description?: string;
    };

    const imageUrl = request.file ? `/static/${request.file.filename}` : undefined;

    const product = await productsRepository.create({
      name: body.name,
      price: body.price,
      category: body.category,
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(imageUrl !== undefined ? { imageUrl } : {}),
      accountEmail: body.accountEmail,
    });

    formatSuccess(response, product, "201");
  },
);

productsRouter.patch(
  "/:id",
  upload.single("image"),
  validate(updateProductInputSchema, "body"),
  async (request, response) => {
    const body = request.body as {
      accountEmail: string;
      id: number;
      name?: string;
      price?: number;
      category?: string;
      description?: string;
    };

    const existing = await productsRepository.findById(body.id);
    if (!existing) {
      formatError(response, "Product not found", "404");
      return;
    }

    if (existing.accountEmail !== body.accountEmail) {
      formatError(response, "Forbidden", "403");
      return;
    }

    const imageUrl = request.file ? `/static/${request.file.filename}` : undefined;

    const updated = await productsRepository.update(body.id, {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.price !== undefined ? { price: body.price } : {}),
      ...(body.category !== undefined ? { category: body.category } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(imageUrl !== undefined ? { imageUrl } : {}),
    });

    formatSuccess(response, updated, "200");
  },
);