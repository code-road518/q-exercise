import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Seeding database...');

  // Create categories
  const algorithms = await prisma.category.upsert({
    where: { name: '算法' },
    update: {},
    create: {
      name: '算法',
      description: '算法相关题目',
    },
  });

  const dataStructures = await prisma.category.upsert({
    where: { name: '数据结构' },
    update: {},
    create: {
      name: '数据结构',
      description: '数据结构相关题目',
    },
  });

  const math = await prisma.category.upsert({
    where: { name: '数学' },
    update: {},
    create: {
      name: '数学',
      description: '数学相关题目',
    },
  });

  // Create admin user
  const bcrypt = await import('bcrypt');
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@practice.app' },
    update: {},
    create: {
      email: 'admin@practice.app',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  // Create sample questions
  const questions = [
    {
      title: '两数之和',
      description: '给定一个整数数组和一个目标值，找出数组中和为目标值的两个数。',
      content: `给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值的那两个整数，并返回它们的数组下标。

你可以假设每种输入只会对应一个答案。但是，数组中同一个元素在答案里不能重复出现。

示例 1：
输入：nums = [2,7,11,15], target = 9
输出：[0,1]
解释：因为 nums[0] + nums[1] == 9 ，返回 [0, 1] 。`,
      difficulty: 'EASY',
      categoryId: algorithms.id,
      tags: '数组，哈希表',
      correctOptionLabel: 'B',
      explanation: '使用哈希表存储已遍历的数字及其索引，可以在 O(1) 时间内查找目标值是否存在。',
    },
    {
      title: '反转链表',
      description: '反转一个单链表。',
      content: `给你单链表的头节点 head ，请你反转链表，并返回反转后的链表。

示例 1：
输入：head = [1,2,3,4,5]
输出：[5,4,3,2,1]

示例 2：
输入：head = [1,2]
输出：[2,1]`,
      difficulty: 'EASY',
      categoryId: dataStructures.id,
      tags: '链表，递归',
      correctOptionLabel: 'C',
      explanation: '可以使用迭代或递归的方式反转链表。迭代方法需要三个指针：prev、curr、next。',
    },
    {
      title: '有效的括号',
      description: '判断括号字符串是否有效。',
      content: `给定一个只包括 '('，')'，'{'，'}'，'['，']' 的字符串 s ，判断字符串是否有效。

有效字符串需满足：
1. 左括号必须用相同类型的右括号闭合。
2. 左括号必须以正确的顺序闭合。
3. 每个右括号都有一个对应的相同类型的左括号。

示例 1：
输入：s = "()"
输出：true`,
      difficulty: 'EASY',
      categoryId: algorithms.id,
      tags: '栈，字符串',
      correctOptionLabel: 'A',
      explanation: '使用栈数据结构，遇到左括号入栈，遇到右括号检查栈顶是否匹配。',
    },
  ];

  for (const q of questions) {
    const options = [
      { label: 'A', content: '选项 A 的内容', isCorrect: q.correctOptionLabel === 'A' },
      { label: 'B', content: '选项 B 的内容', isCorrect: q.correctOptionLabel === 'B' },
      { label: 'C', content: '选项 C 的内容', isCorrect: q.correctOptionLabel === 'C' },
      { label: 'D', content: '选项 D 的内容', isCorrect: q.correctOptionLabel === 'D' },
    ];

    const correctOption = options.find(o => o.isCorrect)!;

    await prisma.question.create({
      data: {
        title: q.title,
        description: q.description,
        content: q.content,
        difficulty: q.difficulty as any,
        categoryId: q.categoryId,
        tags: q.tags,
        correctOptionId: correctOption.label, // We'll update this after creating options
        explanation: q.explanation,
        status: 'PUBLISHED',
        options: {
          create: options.map(opt => ({
            label: opt.label,
            content: opt.content,
            isCorrect: opt.isCorrect,
          })),
        },
      },
    });
  }

  console.log('✅ Database seeded successfully!');
  console.log(`   - Created ${await prisma.category.count()} categories`);
  console.log(`   - Created ${await prisma.question.count()} questions`);
  console.log(`   - Created admin user: admin@practice.app / admin123`);
}

seed()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
