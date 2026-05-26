'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ChevronRight, Zap } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  category: string;
  language: string;
  description: string;
  code: string;
  tags: string[];
}

const TEMPLATES: Template[] = [
  {
    id: 'auth-jwt',
    name: 'JWT Authentication',
    category: 'Auth',
    language: 'typescript',
    description: 'Login with JWT token generation and validation',
    tags: ['auth', 'security', 'jwt'],
    code: `async function loginUser(email: string, password: string) {
  if (!email || !password) throw new Error('Credentials required');
  const user = await db.users.findOne({ email });
  if (!user) throw new Error('User not found');
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new Error('Invalid credentials');
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '24h' });
  return { token, user: { id: user.id, email: user.email, role: user.role } };
}`,
  },
  {
    id: 'rest-crud',
    name: 'REST CRUD API',
    category: 'API',
    language: 'typescript',
    description: 'Full CRUD endpoint with validation and error handling',
    tags: ['api', 'rest', 'crud'],
    code: `POST /api/products
Content-Type: application/json

Request:
{
  "name": "string (required, 2-100 chars)",
  "price": "number (required, > 0)",
  "category": "string (required, enum: electronics|clothing|food)",
  "stock": "integer (optional, >= 0, default: 0)"
}

Response 201: { "id": "uuid", "name": "string", "price": "number", "createdAt": "ISO8601" }
Response 400: { "error": "Validation failed", "details": [...] }
Response 409: { "error": "Product already exists" }`,
  },
  {
    id: 'payment',
    name: 'Payment Processing',
    category: 'E-commerce',
    language: 'typescript',
    description: 'Stripe payment with inventory management',
    tags: ['payment', 'stripe', 'transactions'],
    code: `async function processPayment(orderId: string, paymentMethod: string) {
  const order = await db.orders.findById(orderId);
  if (!order || order.status !== 'pending') throw new Error('Invalid order');
  
  const charge = await stripe.charges.create({
    amount: order.totalCents,
    currency: 'usd',
    source: paymentMethod,
    metadata: { orderId }
  });
  
  await db.transaction(async (trx) => {
    await trx.orders.update(orderId, { status: 'paid', chargeId: charge.id });
    for (const item of order.items) {
      await trx.inventory.decrement(item.productId, item.quantity);
    }
  });
  
  await emailService.sendConfirmation(order.userId, orderId);
  return { success: true, chargeId: charge.id };
}`,
  },
  {
    id: 'data-transform',
    name: 'Data Transformation',
    category: 'Utils',
    language: 'python',
    description: 'Complex data pipeline with validation',
    tags: ['data', 'pipeline', 'validation'],
    code: `def transform_user_data(raw_data: list[dict]) -> list[dict]:
    """Transform and validate raw user records."""
    result = []
    for record in raw_data:
        if not record.get('email') or '@' not in record['email']:
            raise ValueError(f"Invalid email: {record.get('email')}")
        
        transformed = {
            'id': str(uuid.uuid4()),
            'email': record['email'].lower().strip(),
            'name': record.get('name', '').title(),
            'age': int(record.get('age', 0)),
            'active': bool(record.get('active', True)),
            'created_at': datetime.utcnow().isoformat()
        }
        
        if transformed['age'] < 0 or transformed['age'] > 150:
            raise ValueError(f"Invalid age: {transformed['age']}")
        
        result.append(transformed)
    return result`,
  },
  {
    id: 'cache-service',
    name: 'Cache Service',
    category: 'Infrastructure',
    language: 'typescript',
    description: 'Redis cache with TTL and invalidation',
    tags: ['cache', 'redis', 'performance'],
    code: `class CacheService {
  private redis: Redis;
  private defaultTTL = 3600;

  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  async set<T>(key: string, value: T, ttl = this.defaultTTL): Promise<void> {
    if (ttl <= 0) throw new Error('TTL must be positive');
    await this.redis.setex(key, ttl, JSON.stringify(value));
  }

  async invalidate(pattern: string): Promise<number> {
    const keys = await this.redis.keys(pattern);
    if (keys.length === 0) return 0;
    return this.redis.del(...keys);
  }

  async getOrSet<T>(key: string, factory: () => Promise<T>, ttl?: number): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const fresh = await factory();
    await this.set(key, fresh, ttl);
    return fresh;
  }
}`,
  },
  {
    id: 'graphql-resolver',
    name: 'GraphQL Resolver',
    category: 'API',
    language: 'typescript',
    description: 'GraphQL resolver with auth and pagination',
    tags: ['graphql', 'resolver', 'pagination'],
    code: `const resolvers = {
  Query: {
    users: async (_: unknown, { page = 1, limit = 20, filter }: QueryArgs, ctx: Context) => {
      if (!ctx.user) throw new AuthenticationError('Not authenticated');
      if (ctx.user.role !== 'admin') throw new ForbiddenError('Admin only');
      
      const offset = (page - 1) * limit;
      const where = filter ? { name: { contains: filter } } : {};
      
      const [users, total] = await Promise.all([
        db.users.findMany({ where, skip: offset, take: limit, orderBy: { createdAt: 'desc' } }),
        db.users.count({ where })
      ]);
      
      return { users, total, page, pages: Math.ceil(total / limit), hasNext: page * limit < total };
    }
  }
};`,
  },
];

const CATEGORIES = ['All', ...Array.from(new Set(TEMPLATES.map(t => t.category)))];

interface TemplateLibraryProps {
  onSelect: (code: string, language: string) => void;
  onClose: () => void;
}

export default function TemplateLibrary({ onSelect, onClose }: TemplateLibraryProps) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = TEMPLATES.filter(t => {
    const matchCat = activeCategory === 'All' || t.category === activeCategory;
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.tags.some(tag => tag.includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="glass rounded-2xl border overflow-hidden"
      style={{ borderColor: 'var(--border)' }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <BookOpen className="w-4 h-4 text-indigo-400" />
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Template Library</span>
        <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400">{TEMPLATES.length} templates</span>
        <button onClick={onClose} className="ml-auto text-xs px-2 py-1 rounded-lg hover:bg-white/10 transition-colors" style={{ color: 'var(--text-muted)' }}>
          Close
        </button>
      </div>

      {/* Search */}
      <div className="px-4 pt-3">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search templates..."
          className="w-full rounded-lg px-3 py-2 text-sm outline-none border"
          style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', borderColor: 'var(--border)' }}
        />
      </div>

      {/* Category pills */}
      <div className="flex gap-1.5 px-4 py-3 overflow-x-auto">
        {CATEGORIES.map(cat => (
          <motion.button
            key={cat}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveCategory(cat)}
            className="flex-shrink-0 text-xs px-3 py-1 rounded-full font-medium transition-colors"
            style={{
              background: activeCategory === cat ? '#6366f1' : 'var(--bg-card)',
              color: activeCategory === cat ? 'white' : 'var(--text-secondary)',
              border: `1px solid ${activeCategory === cat ? '#6366f1' : 'var(--border)'}`,
            }}
          >
            {cat}
          </motion.button>
        ))}
      </div>

      {/* Templates grid */}
      <div className="px-4 pb-4 grid grid-cols-1 gap-2 max-h-72 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {filtered.map((template, i) => (
            <motion.div
              key={template.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer group transition-all"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
              whileHover={{ borderColor: '#6366f1', background: 'rgba(99,102,241,0.05)' }}
              onClick={() => { onSelect(template.code, template.language); onClose(); }}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{template.name}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
                    {template.language}
                  </span>
                </div>
                <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>{template.description}</p>
                <div className="flex gap-1 mt-1.5">
                  {template.tags.map(tag => (
                    <span key={tag} className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8' }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
              <motion.div
                initial={{ opacity: 0, x: -5 }}
                whileHover={{ opacity: 1, x: 0 }}
                className="flex items-center gap-1 text-indigo-400 flex-shrink-0"
              >
                <Zap className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Use</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>No templates match your search</div>
        )}
      </div>
    </motion.div>
  );
}
