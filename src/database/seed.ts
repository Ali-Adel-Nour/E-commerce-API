import { PrismaClient, UserRole, OrderStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // Create Admin User
  console.log('👤 Creating admin user...');
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@ecommerce.com',
      password: adminPassword,
      name: 'Admin User',
      role: UserRole.ADMIN,
    },
  });
  console.log(`✅ Admin created: ${admin.email} (Password: Admin@123)`);

  // Create Customer Users
  console.log('👥 Creating customer users...');
  const customerPassword = await bcrypt.hash('Customer@123', 12);
  const customer1 = await prisma.user.create({
    data: {
      email: 'customer1@example.com',
      password: customerPassword,
      name: 'John Doe',
      role: UserRole.CUSTOMER,
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      email: 'customer2@example.com',
      password: customerPassword,
      name: 'Jane Smith',
      role: UserRole.CUSTOMER,
    },
  });
  console.log(`✅ Customers created (Password: Customer@123)`);

  // Create Products - Electronics
  console.log('📦 Creating products...');
  const products = await Promise.all([
    // Electronics
    prisma.product.create({
      data: {
        name: 'iPhone 15 Pro',
        description: 'Latest iPhone with A17 Pro chip and titanium design',
        price: 999.99,
        category: 'Electronics',
        stock: 50,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=iPhone+15+Pro',
      },
    }),
    prisma.product.create({
      data: {
        name: 'MacBook Pro 16"',
        description: 'Powerful laptop with M3 Max chip',
        price: 2499.99,
        category: 'Electronics',
        stock: 30,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=MacBook+Pro',
      },
    }),
    prisma.product.create({
      data: {
        name: 'AirPods Pro',
        description: 'Active noise cancellation and spatial audio',
        price: 249.99,
        category: 'Electronics',
        stock: 100,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=AirPods+Pro',
      },
    }),
    prisma.product.create({
      data: {
        name: 'iPad Air',
        description: '10.9-inch Liquid Retina display with M1 chip',
        price: 599.99,
        category: 'Electronics',
        stock: 75,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=iPad+Air',
      },
    }),

    // Clothing
    prisma.product.create({
      data: {
        name: 'Nike Air Max',
        description: 'Comfortable running shoes with air cushioning',
        price: 129.99,
        category: 'Clothing',
        stock: 200,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=Nike+Air+Max',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Levi\'s 501 Jeans',
        description: 'Classic straight fit jeans',
        price: 79.99,
        category: 'Clothing',
        stock: 150,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=Levis+Jeans',
      },
    }),
    prisma.product.create({
      data: {
        name: 'North Face Jacket',
        description: 'Waterproof winter jacket',
        price: 199.99,
        category: 'Clothing',
        stock: 80,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=North+Face+Jacket',
      },
    }),

    // Home & Garden
    prisma.product.create({
      data: {
        name: 'Dyson V15 Vacuum',
        description: 'Cordless vacuum with laser detection',
        price: 649.99,
        category: 'Home & Garden',
        stock: 40,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=Dyson+Vacuum',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Smart Coffee Maker',
        description: 'WiFi-enabled coffee maker with app control',
        price: 149.99,
        category: 'Home & Garden',
        stock: 60,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=Coffee+Maker',
      },
    }),

    // Books
    prisma.product.create({
      data: {
        name: 'Clean Code',
        description: 'A Handbook of Agile Software Craftsmanship',
        price: 39.99,
        category: 'Books',
        stock: 120,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=Clean+Code',
      },
    }),
    prisma.product.create({
      data: {
        name: 'The Pragmatic Programmer',
        description: 'Your Journey To Mastery',
        price: 44.99,
        category: 'Books',
        stock: 90,
        isAvailable: true,
        imageUrl: 'https://via.placeholder.com/300x300?text=Pragmatic+Programmer',
      },
    }),

    // Out of stock product
    prisma.product.create({
      data: {
        name: 'PlayStation 5',
        description: 'Next-gen gaming console',
        price: 499.99,
        category: 'Electronics',
        stock: 0,
        isAvailable: false,
        imageUrl: 'https://via.placeholder.com/300x300?text=PS5',
      },
    }),
  ]);
  console.log(`✅ Created ${products.length} products`);

  // Create Sample Orders
  console.log('🛒 Creating sample orders...');
  const order1 = await prisma.order.create({
    data: {
      userId: customer1.id,
      status: OrderStatus.DELIVERED,
      totalAmount: 1249.98,
      orderItems: {
        create: [
          {
            productId: products[0].id, // iPhone
            quantity: 1,
            price: products[0].price,
          },
          {
            productId: products[2].id, // AirPods
            quantity: 1,
            price: products[2].price,
          },
        ],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      userId: customer2.id,
      status: OrderStatus.PROCESSING,
      totalAmount: 3099.98,
      orderItems: {
        create: [
          {
            productId: products[1].id, // MacBook
            quantity: 1,
            price: products[1].price,
          },
          {
            productId: products[3].id, // iPad
            quantity: 1,
            price: products[3].price,
          },
        ],
      },
    },
  });

  const order3 = await prisma.order.create({
    data: {
      userId: customer1.id,
      status: OrderStatus.PENDING,
      totalAmount: 409.97,
      orderItems: {
        create: [
          {
            productId: products[4].id, // Nike shoes
            quantity: 2,
            price: products[4].price,
          },
          {
            productId: products[9].id, // Clean Code book
            quantity: 3,
            price: products[9].price,
          },
        ],
      },
    },
  });

  console.log(`✅ Created 3 sample orders`);

  console.log('\n🎉 Database seeding completed successfully!\n');
  console.log('📝 Test Credentials:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Admin:');
  console.log('  Email: admin@ecommerce.com');
  console.log('  Password: Admin@123');
  console.log('\nCustomers:');
  console.log('  Email: customer1@example.com');
  console.log('  Password: Customer@123');
  console.log('\n  Email: customer2@example.com');
  console.log('  Password: Customer@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
