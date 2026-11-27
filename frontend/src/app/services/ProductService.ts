import axios from "axios";
import { serverApi } from "../../lib/config";
import { Product, ProductInput, ProductInquiry } from "../../lib/types/product";
import { ProductStatus } from "../../lib/enums/product.enum";

class ProductService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  private toFormData(input: Partial<ProductInput>): FormData {
    const formData = new FormData();
    Object.entries(input).forEach(([key, value]) => {
      if (key === "productImages") return;
      if (value !== undefined) formData.append(key, String(value));
    });
    input.productImages?.forEach((file) => formData.append("productImages", file));
    return formData;
  }

  public async getProducts(input: ProductInquiry): Promise<Product[]> {
    try {
      const params = new URLSearchParams({
        order: input.order,
        page: String(input.page),
        limit: String(input.limit),
      });
      if (input.productCollection)
        params.set("productCollection", input.productCollection);
      if (input.search) params.set("search", input.search);

      const result = await axios.get(`${this.path}/product/all?${params}`);
      console.log("getProducts:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getProducts:", err);
      throw err;
    }
  }

  public async getProduct(productId: string): Promise<Product> {
    try {
      const url = `${this.path}/product/${productId}`;
      const result = await axios.get(url, { withCredentials: true });
      console.log("getProduct:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getProduct:", err);
      throw err;
    }
  }

  /** SELLER */
  public async getMyProducts(): Promise<Product[]> {
    try {
      const url = `${this.path}/product/mine`;
      const result = await axios.get(url, { withCredentials: true });
      console.log("getMyProducts:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getMyProducts:", err);
      throw err;
    }
  }

  public async createProduct(input: ProductInput): Promise<Product> {
    try {
      const result = await axios.post(
        `${this.path}/product/create`,
        this.toFormData(input),
        { withCredentials: true },
      );
      console.log("createProduct:", result);

      return result.data;
    } catch (err) {
      console.log("Error, createProduct:", err);
      throw err;
    }
  }

  public async updateProduct(
    id: string,
    input: Partial<ProductInput> & { productStatus?: ProductStatus },
  ): Promise<Product> {
    try {
      const result = await axios.post(
        `${this.path}/product/update/${id}`,
        this.toFormData(input),
        { withCredentials: true },
      );
      console.log("updateProduct:", result);

      return result.data;
    } catch (err) {
      console.log("Error, updateProduct:", err);
      throw err;
    }
  }

  /** FAVORITE */
  public async getFavorites(): Promise<Product[]> {
    try {
      const url = `${this.path}/favorite/all`;
      const result = await axios.get(url, { withCredentials: true });
      return result.data;
    } catch (err) {
      console.log("Error, getFavorites:", err);
      throw err;
    }
  }

  public async getFavoriteIds(): Promise<string[]> {
    try {
      const url = `${this.path}/favorite/ids`;
      const result = await axios.get(url, { withCredentials: true });
      return result.data;
    } catch (err) {
      console.log("Error, getFavoriteIds:", err);
      throw err;
    }
  }

  public async toggleFavorite(id: string): Promise<boolean> {
    try {
      const url = `${this.path}/favorite/${id}`;
      const result = await axios.post(url, {}, { withCredentials: true });
      return result.data.isFavorite;
    } catch (err) {
      console.log("Error, toggleFavorite:", err);
      throw err;
    }
  }
}

export default ProductService;
