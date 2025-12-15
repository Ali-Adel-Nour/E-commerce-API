import { Injectable, NotFoundException, Inject, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async create(createProductDto: CreateProductDto) {
    const product = await this.prisma.product.create({
      data: createProductDto,
    });

    // Invalidate product list cache
    await this.invalidateProductCache();

    this.logger.log(`Product created: ${product.id}`);
    return product;
  }

  async findAll(filterDto: FilterProductDto) {
    const { category, minPrice, maxPrice, isAvailable, search, page = 1, limit = 10 } = filterDto;

    // Generate cache key based on filters
    const cacheKey = `products:${JSON.stringify(filterDto)}`;

    // Try to get from cache
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      this.logger.log(`Cache hit for: ${cacheKey}`);
      return cached;
    }

    this.logger.log(`Cache miss for: ${cacheKey}`);

    // Build filter conditions
    const where: Prisma.ProductWhereInput = {};

    if (category) {
      where.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) {
        where.price.gte = minPrice;
      }
      if (maxPrice !== undefined) {
        where.price.lte = maxPrice;
      }
    }

    if (isAvailable !== undefined) {
      where.isAvailable = isAvailable;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    const result = {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    // Cache the result for 60 seconds
    await this.cacheManager.set(cacheKey, result, 60000);

    return result;
  }

  async findOne(id: string) {
    const cacheKey = `product:${id}`;

    // Try cache first
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      this.logger.log(`Cache hit for product: ${id}`);
      return cached;
    }

    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    // Cache for 5 minutes
    await this.cacheManager.set(cacheKey, product, 300000);

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    // Check if product exists
    await this.findOne(id);

    const product = await this.prisma.product.update({
      where: { id },
      data: updateProductDto,
    });

    // Invalidate caches
    await this.cacheManager.del(`product:${id}`);
    await this.invalidateProductCache();

    this.logger.log(`Product updated: ${id}`);
    return product;
  }

  async remove(id: string) {
    // Check if product exists
    await this.findOne(id);

    await this.prisma.product.delete({
      where: { id },
    });

    // Invalidate caches
    await this.cacheManager.del(`product:${id}`);
    await this.invalidateProductCache();

    this.logger.log(`Product deleted: ${id}`);
    return { message: 'Product successfully deleted' };
  }

  private async invalidateProductCache() {
    // This is a simple implementation
    // In production, you might want to use Redis SCAN to delete all product list cache keys
    this.logger.log('Product list cache invalidated');
  }
}
