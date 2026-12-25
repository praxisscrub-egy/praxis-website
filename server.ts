import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, {type Request, type Response} from 'express';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

const SALE_PRICE = 900;
const VALID_COLORS = new Set(['burgundy', 'navy', 'black']);
const VALID_SIZES = new Set(['XL', 'XXL', 'XXXL']);
const MAX_QUANTITY_PER_LINE = 20;

interface StoredReply {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  tokenHash: string;
}

interface StoredReview {
  id: string;
  name: string;
  university: string;
  colorId: 'burgundy' | 'navy' | 'black';
  rating: number;
  comment: string;
  createdAt: string;
  tokenHash: string;
  replies: StoredReply[];
}

interface StoredOrderItem {
  colorId: 'burgundy' | 'navy' | 'black';
  size: 'XL' | 'XXL' | 'XXXL';
  quantity: number;
}

interface StoredOrder {
  orderRef: string;
  items: StoredOrderItem[];
  totalUnits: number;
  total: number;
  fullName: string;
  phone: string;
  governorate: string;
  address: string;
  university: string;
  faculty: string;
  academicYear: string;
  createdAt: string;
}

interface StoreDatabase {
  visits: number;
  orders: StoredOrder[];
  reviews: StoredReview[];
}

function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function tokensMatch(raw: string, storedHash: string): boolean {
  if (!raw || !storedHash) return false;
  const candidate = Buffer.from(hashToken(raw), 'hex');
  const expected = Buffer.from(storedHash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function loadStore(): StoreDatabase {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return {visits: 20, orders: [], reviews: []};
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
    return {
      visits: typeof parsed.visits === 'number' && parsed.visits >= 0 ? parsed.visits : 20,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    };
  } catch {
    return {visits: 20, orders: [], reviews: []};
  }
}

function saveStore(db: StoreDatabase): void {
  fs.mkdirSync(DATA_DIR, {recursive: true});
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function normalizePhone(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[^\d+]/g, '');
}

function isValidEgyptianMobile(phone: string): boolean {
  const digits = phone.replace(/^\+/, '');
  return /^(01[0125]\d{8}|201[0125]\d{8})$/.test(digits);
}

function toPublicReview(review: StoredReview) {
  return {
    id: review.id,
    name: review.name,
    university: review.university,
    colorId: review.colorId,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
    replies: review.replies.map((reply) => ({
      id: reply.id,
      author: reply.author,
      text: reply.text,
      createdAt: reply.createdAt,
    })),
  };
}

function generateOrderRef(): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `PX-${datePart}-${suffix}`;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit: '64kb'}));

  const db = loadStore();

  app.get('/api/visits', (_req: Request, res: Response) => {
    res.set('Cache-Control', 'no-store');
    res.json({ok: true, count: db.visits});
  });

  app.post('/api/visits/track', (_req: Request, res: Response) => {
    res.set('Cache-Control', 'no-store');
    db.visits += 1;
    saveStore(db);
    res.json({ok: true, count: db.visits});
  });

  app.post('/api/orders', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ok: false, error: 'بيانات الطلب غير صالحة.'});
      return;
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 30) {
      res.status(400).json({ok: false, error: 'يرجى اختيار منتج واحد على الأقل.'});
      return;
    }

    const items: StoredOrderItem[] = [];
    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== 'object') {
        res.status(400).json({ok: false, error: 'تفاصيل المنتج غير صالحة.'});
        return;
      }
      const colorId = (rawItem as Record<string, unknown>).colorId;
      const size = (rawItem as Record<string, unknown>).size;
      const quantity = Number((rawItem as Record<string, unknown>).quantity);
      if (
        typeof colorId !== 'string' ||
        !VALID_COLORS.has(colorId) ||
        typeof size !== 'string' ||
        !VALID_SIZES.has(size) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_QUANTITY_PER_LINE
      ) {
        res.status(400).json({ok: false, error: 'اللون أو المقاس أو الكمية غير صالحة.'});
        return;
      }
      items.push({
        colorId: colorId as StoredOrderItem['colorId'],
        size: size as StoredOrderItem['size'],
        quantity,
      });
    }

    const fullName = sanitizeText(body.fullName, 120);
    const phone = normalizePhone(body.phone);
    const governorate = sanitizeText(body.governorate, 80);
    const address = sanitizeText(body.address, 260);
    const university = sanitizeText(body.university, 140);
    const faculty = sanitizeText(body.faculty, 100);
    const academicYear = sanitizeText(body.academicYear, 80);

    if (fullName.length < 2) {
      res.status(400).json({ok: false, error: 'يرجى كتابة الاسم بالكامل.'});
      return;
    }
    if (!isValidEgyptianMobile(phone)) {
      res.status(400).json({ok: false, error: 'أدخل رقم موبايل مصري صحيح مكون من 11 رقماً.'});
      return;
    }
    if (!governorate) {
      res.status(400).json({ok: false, error: 'يرجى اختيار المحافظة.'});
      return;
    }
    if (address.length < 5) {
      res.status(400).json({ok: false, error: 'يرجى كتابة العنوان بالتفصيل.'});
      return;
    }
    if (university.length < 2) {
      res.status(400).json({ok: false, error: 'يرجى اختيار أو كتابة الجامعة.'});
      return;
    }
    if (faculty.length < 2) {
      res.status(400).json({ok: false, error: 'يرجى اختيار أو كتابة الكلية.'});
      return;
    }
    if (!academicYear) {
      res.status(400).json({ok: false, error: 'يرجى اختيار الفرقة الدراسية.'});
      return;
    }

    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = totalUnits * SALE_PRICE;
    const orderRef = generateOrderRef();

    const order: StoredOrder = {
      orderRef,
      items,
      totalUnits,
      total,
      fullName,
      phone,
      governorate,
      address,
      university,
      faculty,
      academicYear,
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(order);
    saveStore(db);

    res.status(201).json({ok: true, orderRef, totalUnits, total});
  });

  app.get('/api/reviews', (_req: Request, res: Response) => {
    res.set('Cache-Control', 'no-store');
    res.json({ok: true, reviews: db.reviews.map(toPublicReview)});
  });

  app.post('/api/reviews', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ok: false, error: 'بيانات التقييم غير صالحة.'});
      return;
    }

    const name = sanitizeText(body.name, 60);
    const university = sanitizeText(body.university, 100);
    const colorId = typeof body.colorId === 'string' && VALID_COLORS.has(body.colorId)
      ? (body.colorId as StoredReview['colorId'])
      : 'burgundy';
    const rating = Number(body.rating);
    const comment = sanitizeText(body.comment, 400);

    if (name.length < 2) {
      res.status(400).json({ok: false, error: 'يرجى كتابة اسمك.'});
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ok: false, error: 'يرجى اختيار عدد النجوم.'});
      return;
    }
    if (comment.length < 5) {
      res.status(400).json({ok: false, error: 'اكتب كومنتك باختصار (5 أحرف على الأقل).'});
      return;
    }

    const deleteToken = crypto.randomBytes(24).toString('hex');
    const review: StoredReview = {
      id: `rev_${crypto.randomUUID()}`,
      name,
      university,
      colorId,
      rating,
      comment,
      createdAt: new Date().toISOString(),
      tokenHash: hashToken(deleteToken),
      replies: [],
    };

    db.reviews.unshift(review);
    saveStore(db);

    res.status(201).json({ok: true, review: toPublicReview(review), deleteToken});
  });

  app.delete('/api/reviews/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    const token = sanitizeText(req.header('X-Review-Token'), 128);
    const index = db.reviews.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ok: false, error: 'التقييم غير موجود.'});
      return;
    }
    if (!tokensMatch(token, db.reviews[index].tokenHash)) {
      res.status(403).json({ok: false, error: 'غير مصرح بحذف هذا التقييم.'});
      return;
    }
    db.reviews.splice(index, 1);
    saveStore(db);
    res.json({ok: true});
  });

  app.post('/api/reviews/:id/replies', (req: Request, res: Response) => {
    const id = req.params.id;
    const review = db.reviews.find((item) => item.id === id);
    if (!review) {
      res.status(404).json({ok: false, error: 'التقييم غير موجود.'});
      return;
    }

    const body = req.body as Record<string, unknown> | null;
    const author = sanitizeText(body?.author, 60) || 'عميل';
    const text = sanitizeText(body?.text, 300);

    if (text.length < 2) {
      res.status(400).json({ok: false, error: 'اكتب الكومنت أولاً.'});
      return;
    }

    const deleteToken = crypto.randomBytes(24).toString('hex');
    const reply: StoredReply = {
      id: `rep_${crypto.randomUUID()}`,
      author,
      text,
      createdAt: new Date().toISOString(),
      tokenHash: hashToken(deleteToken),
    };

    review.replies.push(reply);
    saveStore(db);

    res.status(201).json({
      ok: true,
      reply: {
        id: reply.id,
        author: reply.author,
        text: reply.text,
        createdAt: reply.createdAt,
      },
      deleteToken,
    });
  });

  app.delete('/api/reviews/:id/replies/:replyId', (req: Request, res: Response) => {
    const {id, replyId} = req.params;
    const token = sanitizeText(req.header('X-Review-Token'), 128);
    const review = db.reviews.find((item) => item.id === id);
    if (!review) {
      res.status(404).json({ok: false, error: 'التقييم غير موجود.'});
      return;
    }
    const replyIndex = review.replies.findIndex((item) => item.id === replyId);
    if (replyIndex === -1) {
      res.status(404).json({ok: false, error: 'الكومنت غير موجود.'});
      return;
    }
    if (!tokensMatch(token, review.replies[replyIndex].tokenHash)) {
      res.status(403).json({ok: false, error: 'غير مصرح بحذف هذا الكومنت.'});
      return;
    }
    review.replies.splice(replyIndex, 1);
    saveStore(db);
    res.json({ok: true});
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Praxis Scrubs server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
