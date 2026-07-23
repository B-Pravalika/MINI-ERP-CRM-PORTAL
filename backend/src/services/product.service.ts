import { productModel } from "../models/product.model";
import { CreateProductDTO, UpdateProductDTO, ProductQueryParams } from "../types/product.types";

export class ProductService {
  async getProducts(params: ProductQueryParams) {
    return productModel.findAll(params);
  }

  async listProducts(params: ProductQueryParams) {
    return productModel.findAll(params);
  }

  async getProductById(id: string) {
    const product = await productModel.findById(id);
    if (!product) {
      const error: any = new Error(`Product with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }
    return product;
  }

  async getProductDetails(id: string) {
    return this.getProductById(id);
  }

  async createProduct(dto: CreateProductDTO) {
    const existing = await productModel.findBySku(dto.sku);
    if (existing) {
      const error: any = new Error(`Product SKU '${dto.sku}' already exists in catalog`);
      error.statusCode = 409;
      throw error;
    }
    return productModel.create(dto);
  }

  async updateProduct(id: string, dto: UpdateProductDTO) {
    await this.getProductById(id);
    return productModel.update(id, dto);
  }

  async deleteProduct(id: string) {
    await this.getProductById(id);
    return productModel.delete(id);
  }
}

export const productService = new ProductService();
