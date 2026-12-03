import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 1. Seed Users (idempotent via email)
  await prisma.user.upsert({
    where: { email: 'admin@gitsbooks.com' },
    update: { name: 'Catalog Admin', role: UserRole.ADMIN },
    create: {
      name: 'Catalog Admin',
      email: 'admin@gitsbooks.com',
      password: passwordHash,
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'editor@gitsbooks.com' },
    update: { name: 'Catalog Editor', role: UserRole.USER },
    create: {
      name: 'Catalog Editor',
      email: 'editor@gitsbooks.com',
      password: passwordHash,
      role: UserRole.USER,
    },
  });

  // 2. Seed Authors
  const authors = [
    {
      id: '11111111-1111-4111-8111-111111111101',
      name: 'Pramoedya Ananta Toer',
      nationality: 'Indonesian',
      birthDate: new Date('1925-02-06'),
      bio: 'Indonesian author of novels, short stories, essays, and histories of his homeland and its people.',
    },
    {
      id: '11111111-1111-4111-8111-111111111102',
      name: 'Andrea Hirata',
      nationality: 'Indonesian',
      birthDate: new Date('1967-10-24'),
      bio: 'Indonesian author best known for the Laskar Pelangi (The Rainbow Troops) tetralogy.',
    },
    {
      id: '11111111-1111-4111-8111-111111111103',
      name: 'Dee Lestari',
      nationality: 'Indonesian',
      birthDate: new Date('1976-01-20'),
      bio: 'Indonesian writer and singer-songwriter famous for the Supernova science-fiction series.',
    },
    {
      id: '11111111-1111-4111-8111-111111111104',
      name: 'Robert C. Martin',
      nationality: 'American',
      birthDate: new Date('1952-12-05'),
      bio: 'Software engineer, instructor, and author of Clean Code and Clean Architecture.',
    },
    {
      id: '11111111-1111-4111-8111-111111111105',
      name: 'Martin Kleppmann',
      nationality: 'German',
      birthDate: new Date('1984-01-01'),
      bio: 'Researcher in distributed systems and author of Designing Data-Intensive Applications.',
    },
    {
      id: '11111111-1111-4111-8111-111111111106',
      name: 'Haruki Murakami',
      nationality: 'Japanese',
      birthDate: new Date('1949-01-12'),
      bio: 'Japanese writer whose novels blend surrealism, melancholy, and magical realism.',
    },
  ];

  for (const author of authors) {
    await prisma.author.upsert({
      where: { id: author.id },
      update: {
        name: author.name,
        nationality: author.nationality,
        birthDate: author.birthDate,
        bio: author.bio,
        deletedAt: null,
      },
      create: author,
    });
  }

  // 3. Seed Publishers
  const publishers = [
    {
      id: '22222222-2222-4222-8222-222222222201',
      name: 'Gramedia Pustaka Utama',
      address: 'Jl. Palmerah Barat No. 29-37, Jakarta, Indonesia',
      website: 'https://www.gramedia.com',
      email: 'editorial@gramedia.com',
    },
    {
      id: '22222222-2222-4222-8222-222222222202',
      name: 'Bentang Pustaka',
      address: 'Jl. Plemburan No. 1, Yogyakarta, Indonesia',
      website: 'https://bentangpustaka.com',
      email: 'redaksi@bentangpustaka.com',
    },
    {
      id: '22222222-2222-4222-8222-222222222203',
      name: "O'Reilly Media",
      address: '1005 Gravenstein Highway North, Sebastopol, CA, USA',
      website: 'https://www.oreilly.com',
      email: 'editors@oreilly.com',
    },
    {
      id: '22222222-2222-4222-8222-222222222204',
      name: 'Pearson Education',
      address: '221 River Street, Hoboken, NJ, USA',
      website: 'https://www.pearson.com',
      email: 'catalog@pearson.com',
    },
    {
      id: '22222222-2222-4222-8222-222222222205',
      name: 'Vintage International',
      address: '1745 Broadway, New York, NY, USA',
      website: 'https://www.penguinrandomhouse.com',
      email: 'vintage@penguinrandomhouse.com',
    },
  ];

  for (const publisher of publishers) {
    await prisma.publisher.upsert({
      where: { id: publisher.id },
      update: {
        name: publisher.name,
        address: publisher.address,
        website: publisher.website,
        email: publisher.email,
        deletedAt: null,
      },
      create: publisher,
    });
  }

  // 4. Seed 18 Books
  const books = [
    {
      id: '33333333-3333-4333-8333-333333333301',
      title: 'Bumi Manusia (This Earth of Mankind)',
      isbn: '978-9799731234',
      publishedYear: 1980,
      pages: 535,
      description: 'First book of the Buru Quartet following Minke in colonial Dutch East Indies.',
      coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111101',
      publisherId: '22222222-2222-4222-8222-222222222201',
    },
    {
      id: '33333333-3333-4333-8333-333333333302',
      title: 'Anak Semua Bangsa (Child of All Nations)',
      isbn: '978-9799731241',
      publishedYear: 1980,
      pages: 539,
      description: 'Second novel of the Buru Quartet exploring awakening national consciousness.',
      coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111101',
      publisherId: '22222222-2222-4222-8222-222222222201',
    },
    {
      id: '33333333-3333-4333-8333-333333333303',
      title: 'Jejak Langkah (Footsteps)',
      isbn: '978-9799731258',
      publishedYear: 1985,
      pages: 640,
      description: 'Third volume of the Buru Quartet chronicling early Indonesian press and organization.',
      coverUrl: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111101',
      publisherId: '22222222-2222-4222-8222-222222222201',
    },
    {
      id: '33333333-3333-4333-8333-333333333304',
      title: 'Rumah Kaca (House of Glass)',
      isbn: '978-9799731265',
      publishedYear: 1988,
      pages: 646,
      description: 'Final novel of the Buru Quartet told from the perspective of Pangemanann.',
      coverUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111101',
      publisherId: '22222222-2222-4222-8222-222222222201',
    },
    {
      id: '33333333-3333-4333-8333-333333333305',
      title: 'Laskar Pelangi',
      isbn: '978-9793062792',
      publishedYear: 2005,
      pages: 529,
      description: 'Inspiring story of ten students and two dedicated teachers in Belitong.',
      coverUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111102',
      publisherId: '22222222-2222-4222-8222-222222222202',
    },
    {
      id: '33333333-3333-4333-8333-333333333306',
      title: 'Sang Pemimpi',
      isbn: '978-9793062921',
      publishedYear: 2006,
      pages: 292,
      description: 'Sequel to Laskar Pelangi about chasing higher education in Europe.',
      coverUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111102',
      publisherId: '22222222-2222-4222-8222-222222222202',
    },
    {
      id: '33333333-3333-4333-8333-333333333307',
      title: 'Edensor',
      isbn: '978-9791227025',
      publishedYear: 2007,
      pages: 288,
      description: 'Third installment following Ikal and Arai across Europe.',
      coverUrl: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111102',
      publisherId: '22222222-2222-4222-8222-222222222202',
    },
    {
      id: '33333333-3333-4333-8333-333333333308',
      title: 'Supernova: Ksatria, Puteri, dan Bintang Jatuh',
      isbn: '978-9791227841',
      publishedYear: 2001,
      pages: 344,
      description: 'Debut sci-fi philosophical novel intertwining physics, romance, and destiny.',
      coverUrl: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111103',
      publisherId: '22222222-2222-4222-8222-222222222202',
    },
    {
      id: '33333333-3333-4333-8333-333333333309',
      title: 'Perahu Kertas',
      isbn: '978-9791227780',
      publishedYear: 2009,
      pages: 444,
      description: 'Coming-of-age story of Kugy and Keenan finding their artistic paths.',
      coverUrl: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111103',
      publisherId: '22222222-2222-4222-8222-222222222202',
    },
    {
      id: '33333333-3333-4333-8333-333333333310',
      title: 'Filosofi Kopi',
      isbn: '978-9791227797',
      publishedYear: 2006,
      pages: 142,
      description: 'Collection of short stories centered around Ben, Jody, and their coffee shop.',
      coverUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111103',
      publisherId: '22222222-2222-4222-8222-222222222202',
    },
    {
      id: '33333333-3333-4333-8333-333333333311',
      title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      isbn: '978-0132350884',
      publishedYear: 2008,
      pages: 464,
      description: 'Practical principles and patterns for writing readable, maintainable code.',
      coverUrl: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111104',
      publisherId: '22222222-2222-4222-8222-222222222204',
    },
    {
      id: '33333333-3333-4333-8333-333333333312',
      title: 'Clean Architecture: A Craftsman Guide to Software Structure',
      isbn: '978-0134494166',
      publishedYear: 2017,
      pages: 432,
      description: 'Universal rules of software architecture that maximize long-term productivity.',
      coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111104',
      publisherId: '22222222-2222-4222-8222-222222222204',
    },
    {
      id: '33333333-3333-4333-8333-333333333313',
      title: 'The Clean Coder',
      isbn: '978-0137081073',
      publishedYear: 2011,
      pages: 256,
      description: 'Disciplines, techniques, and attitudes of professional software craftsmanship.',
      coverUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111104',
      publisherId: '22222222-2222-4222-8222-222222222204',
    },
    {
      id: '33333333-3333-4333-8333-333333333314',
      title: 'Designing Data-Intensive Applications',
      isbn: '978-1449373320',
      publishedYear: 2017,
      pages: 616,
      description: 'The big ideas behind reliable, scalable, and maintainable distributed systems.',
      coverUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111105',
      publisherId: '22222222-2222-4222-8222-222222222203',
    },
    {
      id: '33333333-3333-4333-8333-333333333315',
      title: 'Norwegian Wood',
      isbn: '978-0375704024',
      publishedYear: 1987,
      pages: 296,
      description: 'Nostalgic story of loss and burgeoning sexuality set in 1960s Tokyo.',
      coverUrl: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111106',
      publisherId: '22222222-2222-4222-8222-222222222205',
    },
    {
      id: '33333333-3333-4333-8333-333333333316',
      title: 'Kafka on the Shore',
      isbn: '978-1400079278',
      publishedYear: 2002,
      pages: 467,
      description: 'Metaphysical tale weaving a runaway teenager and an elderly cat-finder.',
      coverUrl: 'https://images.unsplash.com/photo-1491841573634-28140fc7ced7?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111106',
      publisherId: '22222222-2222-4222-8222-222222222205',
    },
    {
      id: '33333333-3333-4333-8333-333333333317',
      title: '1Q84',
      isbn: '978-0307476463',
      publishedYear: 2009,
      pages: 925,
      description: 'Epic parallel-reality novel spanning Tokyo in the year 1984.',
      coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111106',
      publisherId: '22222222-2222-4222-8222-222222222205',
    },
    {
      id: '33333333-3333-4333-8333-333333333318',
      title: 'The Wind-Up Bird Chronicle',
      isbn: '978-0679775430',
      publishedYear: 1994,
      pages: 607,
      description: 'Toru Okada searches for his missing wife and uncovers hidden history.',
      coverUrl: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=400&q=80',
      authorId: '11111111-1111-4111-8111-111111111106',
      publisherId: '22222222-2222-4222-8222-222222222205',
    },
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: { id: book.id },
      update: {
        title: book.title,
        isbn: book.isbn,
        publishedYear: book.publishedYear,
        pages: book.pages,
        description: book.description,
        coverUrl: book.coverUrl,
        authorId: book.authorId,
        publisherId: book.publisherId,
        deletedAt: null,
      },
      create: book,
    });
  }

  console.log('Seed completed: 2 users, 6 authors, 5 publishers, 18 books.');
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
