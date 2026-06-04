import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import AdmZip from 'adm-zip';

dotenv.config();

// Define data interfaces directly to avoid any compilation sync issues
interface Product {
  id: string;
  name: string;
  category: 'skincare' | 'makeup';
  tag: string;
  price: number;
  originalPrice?: number;
  description?: string;
  benefits: string[];
  activeIngredients: string[];
  image: string;
  shopeeUrl: string;
  rating?: number;
  buyCount?: number;
}

interface PromoBanner {
  id: string;
  title: string;
  discount: string;
  description: string;
  image: string;
  link: string;
}

interface UserProfile {
  email: string;
  fullName: string;
  gender: 'Laki-laki' | 'Perempuan';
  age: number;
  skinType?: 'oily' | 'dry' | 'sensitive' | 'combination' | 'normal';
  skinTone?: 'fair' | 'light' | 'medium' | 'olive' | 'dark';
  address?: string;
  savedRoutine?: string;
  savedProducts?: string[];
}

interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

const app = express();
const PORT = 3000;

// Body parser with increased limit to support camera image uploads
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Set up server-side Gemini client securely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Gemini API initialized successfully.');
  } catch (err) {
    console.error('Error initializing Gemini API:', err);
  }
} else {
  console.log('No GEMINI_API_KEY found in env. Running in intelligent simulator mode.');
}

// In-Memory Database for MVP
let DB_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Glad2Glow Blueberry 5% Ceramide Barrier Repair Moisturizer',
    category: 'skincare',
    tag: 'Moisturizer',
    price: 41000,
    originalPrice: 99000,
    activeIngredients: ['Ceramide', 'Blueberry Extract'],
    benefits: ['Memperbaiki skin barrier rusak', 'Menghidrasi kulit 24 jam', 'Meredakan kemerahan & iritasi'],
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20blueberry%20moisturizer',
    rating: 4.9,
    buyCount: 1540
  },
  {
    id: 'p2',
    name: 'Glad2Glow Centella Allantoin Soothing Gel Moisturizer',
    category: 'skincare',
    tag: 'Moisturizer',
    price: 39000,
    originalPrice: 89000,
    activeIngredients: ['Centella Asiatica', 'Allantoin'],
    benefits: ['Menenangkan jerawat meradang', 'Mengontrol sebum/minyak berlebih', 'Tekstur gel super dingin & ringan'],
    image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20centella%20moisturizer',
    rating: 4.8,
    buyCount: 2200
  },
  {
    id: 'p3',
    name: 'Glad2Glow Pomegranate 5% Niacinamide Brightening Moisturizer',
    category: 'skincare',
    tag: 'Moisturizer',
    price: 43000,
    originalPrice: 99000,
    activeIngredients: ['Niacinamide', 'Pomegranate Extract'],
    benefits: ['Mencerahkan kulit kusam', 'Menyamarkan noda hitam bekas jerawat', 'Meratakan warna kulit wajah'],
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20pomegranate%20moisturizer',
    rating: 4.8,
    buyCount: 980
  },
  {
    id: 'p4',
    name: 'Glad2Glow Jeju Tangerine Vita C Power Brightening Serum',
    category: 'skincare',
    tag: 'Serum',
    price: 55000,
    originalPrice: 119000,
    activeIngredients: ['Vitamin C', 'Jeju Tangerine'],
    benefits: ['Antioksidan penangkal radikal bebas', 'Mencerahkan dan meningkatkan kolagen', 'Menyamarkan flek hitam'],
    image: 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20vitamin%20c%20serum',
    rating: 4.7,
    buyCount: 1110
  },
  {
    id: 'p5',
    name: 'Glad2Glow Centella Salicylic Acid Power Acne Serum',
    category: 'skincare',
    tag: 'Serum',
    price: 49000,
    originalPrice: 109000,
    activeIngredients: ['Salicylic Acid', 'Centella Asiatica'],
    benefits: ['Membersihkan pori tersumbat', 'Meredakan komedo & jerawat aktif', 'Mencegah timbulnya bekas jerawat'],
    image: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20acne%20serum',
    rating: 4.9,
    buyCount: 1450
  },
  {
    id: 'p6',
    name: 'Glad2Glow Peach Retinol Moisturizer',
    category: 'skincare',
    tag: 'Moisturizer',
    price: 48000,
    originalPrice: 109000,
    activeIngredients: ['Retinol', 'Peach Extract', 'Ceramide'],
    benefits: ['Mempercepat regenerasi sel kulit', 'Menghilangkan kerutan & garis halus', 'Kulit menjadi kenyal & kencang'],
    image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20peach%20retinol',
    rating: 4.6,
    buyCount: 890
  },
  {
    id: 'p7',
    name: 'Glad2Glow Ultra Light Sunscreen SPF 50 PA+++',
    category: 'skincare',
    tag: 'Sunscreen',
    price: 39000,
    originalPrice: 89000,
    activeIngredients: ['Niacinamide', 'Ceramide'],
    benefits: ['Perlindungan tinggi dari UVA/UVB', 'Sama sekali tidak whitecast & lengket', 'Aman untuk kulit berjerawat & sensitif'],
    image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20sunscreen',
    rating: 4.9,
    buyCount: 3000
  },
  {
    id: 'p8',
    name: 'Glad2Glow Makeup Cover Cushion SPF 35',
    category: 'makeup',
    tag: 'Cushion',
    price: 79000,
    originalPrice: 159000,
    activeIngredients: ['Centella Asiatica', 'Niacinamide'],
    benefits: ['Coverage tinggi menyamarkan ketidaksempurnaan', 'Formula tahan lama & semi-matte finish', 'Ringan di wajah dan tidak cakey'],
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20cushion',
    rating: 4.8,
    buyCount: 1670
  },
  {
    id: 'p9',
    name: 'Glad2Glow Velvet Lip Matte Balm',
    category: 'makeup',
    tag: 'Lip Balm',
    price: 35000,
    originalPrice: 69000,
    activeIngredients: ['Vitamin E', 'Jojoba Oil'],
    benefits: ['Melembabkan bibir pecah-pecah', 'Warna pink natural merona', 'Melindungi bibir dengan hidrasi maksimal'],
    image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: 'https://shopee.co.id/search?keyword=glad2glow%20lip%20matte%20balm',
    rating: 4.7,
    buyCount: 2040
  }
];

let DB_BANNERS: PromoBanner[] = [
  {
    id: 'b1',
    title: 'Diskon Akhir Tahun 50% Off',
    discount: 'Diskon Hingga 50%',
    description: 'Beli paket moisturizer Glad2Glow dapet diskon melimpah! Rawat skin barrier-mu sekarang juga dengan ceramide & blueberry.',
    image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=1200',
    link: 'https://shopee.co.id/search?keyword=glad2glow%20moisturizer'
  },
  {
    id: 'b2',
    title: 'Ramadhan Glowing Set',
    discount: 'Free Serum Mini!',
    description: 'Setiap pembelian Glad2Glow Peach Retinol atau Pomegranate Moisturizer, dapatkan kesempatan bonus Jeju Tangerine Vitamin C Serum mini gratis!',
    image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=1200',
    link: 'https://shopee.co.id/search?keyword=glad2glow%20serum'
  }
];

let DB_USERS: UserProfile[] = [
  {
    email: 'user@gmail.com',
    fullName: 'Sherly Melinda',
    gender: 'Perempuan',
    age: 22,
    skinType: 'combination',
    skinTone: 'light',
    address: 'Jl. Raya Sudirman No. 45, Jakarta Selatan',
    savedProducts: ['p1', 'p4', 'p7']
  }
];

let DB_ADMINS: AdminUser[] = [
  {
    id: 'a1',
    fullName: 'Meyrisa Rahmawati',
    email: 'admin@gmail.com',
    role: 'Super Admin'
  }
];

// --- API ENDPOINTS ---

// GET products
app.get('/api/products', (req, res) => {
  res.json({ success: true, data: DB_PRODUCTS });
});

// POST produce (Admin)
app.post('/api/products', (req, res) => {
  const { name, category, tag, price, originalPrice, description, benefits, activeIngredients, image, shopeeUrl } = req.body;
  
  if (!name || !category || !price || !description) {
    return res.status(400).json({ success: false, message: 'Harap lengkapi field nama, kategori, harga, dan deskripsi produk!' });
  }

  const newProduct: Product = {
    id: 'p' + (DB_PRODUCTS.length + 1),
    name,
    category: category === 'makeup' ? 'makeup' : 'skincare',
    tag: tag || 'Moisturizer',
    price: Number(price),
    originalPrice: originalPrice ? Number(originalPrice) : undefined,
    description,
    benefits: Array.isArray(benefits) ? benefits : (benefits ? benefits.split(',').map((b: string) => b.trim()) : []),
    activeIngredients: Array.isArray(activeIngredients) ? activeIngredients : (activeIngredients ? activeIngredients.split(',').map((v: string) => v.trim()) : []),
    image: image || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600',
    shopeeUrl: shopeeUrl || `https://shopee.co.id/search?keyword=${encodeURIComponent(name)}`,
    rating: 5.0,
    buyCount: 0
  };

  DB_PRODUCTS.unshift(newProduct);
  res.json({ success: true, message: 'Produk berhasil ditambahkan!', data: newProduct });
});

// GET banners
app.get('/api/banners', (req, res) => {
  res.json({ success: true, data: DB_BANNERS });
});

// POST banners (Admin)
app.post('/api/banners', (req, res) => {
  const { title, discount, description, image, link } = req.body;

  if (!title || !discount || !description) {
    return res.status(400).json({ success: false, message: 'Harap lengkapi semua field banner promo!' });
  }

  const newBanner: PromoBanner = {
    id: 'b' + (DB_BANNERS.length + 1),
    title,
    discount,
    description,
    image: image || 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=1200',
    link: link || 'https://shopee.co.id/search?keyword=glad2glow'
  };

  DB_BANNERS.unshift(newBanner);
  res.json({ success: true, message: 'Pamflet promosi berhasil ditambahkan!', data: newBanner });
});

// GET users (Admin)
app.get('/api/users', (req, res) => {
  res.json({ success: true, data: DB_USERS });
});

// GET admins (Admin)
app.get('/api/admins', (req, res) => {
  res.json({ success: true, data: DB_ADMINS });
});

// POST add Admin profile/user (Admin)
app.post('/api/admins', (req, res) => {
  const { fullName, email, role } = req.body;

  if (!fullName || !email) {
    return res.status(400).json({ success: false, message: 'Harap isi nama lengkap dan email admin!' });
  }

  const existing = DB_ADMINS.find(a => a.email === email);
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email admin ini sudah terdaftar!' });
  }

  const newAdmin: AdminUser = {
    id: 'a' + (DB_ADMINS.length + 1),
    fullName,
    email,
    role: role || 'Administrator'
  };

  DB_ADMINS.push(newAdmin);
  res.json({ success: true, message: 'Admin baru berhasil ditambahkan!', data: newAdmin });
});

// POST register user
app.post('/api/auth/register', (req, res) => {
  const { email, fullName, gender, age, skinType, skinTone, address } = req.body;

  if (!email || !fullName || !gender || !age) {
    return res.status(400).json({ success: false, message: 'Harap isi Email, Nama Lengkap, Jenis Kelamin, dan Umur!' });
  }

  const existing = DB_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email ini sudah terdaftar! Harap langsung login.' });
  }

  const newUser: UserProfile = {
    email: email.toLowerCase(),
    fullName,
    gender,
    age: Number(age),
    skinType: skinType || undefined,
    skinTone: skinTone || undefined,
    address: address || '',
    savedProducts: []
  };

  DB_USERS.push(newUser);
  res.json({ success: true, message: 'Pendaftaran sukses! Selamat bergabung di Glad2Glow AI.', data: newUser });
});

// POST login user/admin
app.post('/api/auth/login', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Harap masukkan alamat email!' });
  }

  const lowerEmail = email.toLowerCase();

  // Check admin first
  const admin = DB_ADMINS.find(a => a.email.toLowerCase() === lowerEmail);
  if (admin) {
    return res.json({ success: true, role: 'admin', data: admin, message: 'Login Admin Berhasil!' });
  }

  // Check user
  const user = DB_USERS.find(u => u.email.toLowerCase() === lowerEmail);
  if (user) {
    return res.json({ success: true, role: 'user', data: user, message: 'Login Pengguna Berhasil!' });
  }

  // If email not registered, offer simple quick-create or reject
  return res.status(404).json({
    success: false,
    message: 'Email belum terdaftar. Silakan lakukan pendaftaran (Sign Up) terlebih dahulu.'
  });
});

// PUT update user profile (saved routine, owned products, skin type/tone, etc.)
app.put('/api/users/:email', (req, res) => {
  const { email } = req.params;
  const { skinType, skinTone, savedRoutine, savedProducts, address, fullName, age } = req.body;

  const idx = DB_USERS.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
  }

  const user = DB_USERS[idx];
  if (skinType !== undefined) user.skinType = skinType;
  if (skinTone !== undefined) user.skinTone = skinTone;
  if (savedRoutine !== undefined) user.savedRoutine = typeof savedRoutine === 'string' ? savedRoutine : JSON.stringify(savedRoutine);
  if (savedProducts !== undefined) user.savedProducts = savedProducts;
  if (address !== undefined) user.address = address;
  if (fullName !== undefined) user.fullName = fullName;
  if (age !== undefined) user.age = Number(age);

  res.json({ success: true, data: user, message: 'Profil & data skincare Anda berhasil diperbarui!' });
});


// --- SECURE SERVER SIDE GEMINI ENDPOINTS ---

// AI Skin Tone & Skin Type Scan Simulator/Analyzer API
app.post('/api/ai/scan-skin', async (req, res) => {
  const { imageBase64, selectedTone, selectedType } = req.body;

  // Let's analyze with Gemini if available!
  if (ai) {
    try {
      const prompt = `Analisis foto kulit wajah berikut dan tentukan:
1. Skin Tone (pilih satu dari: Fair Skin, Light Skin, Medium Skin, Olive Skin, Dark Skin).
2. Tipe Kulit (pilih satu dari: oily, kering, sensitif, kombinasi, normal).
Berikan penjelasan mendasar tentang kondisi kulit ini serta 3 bahan aktif skincare Glad2Glow yang sangat direkomendasikan untungnya (misal Ceramide, Niacinamide, Centella Asiatica, dll).
Tolong berikan jawaban dalam format JSON:
{
  "skinTone": "...",
  "skinType": "...",
  "details": "...",
  "recs": ["bahan1", "bahan2", "bahan3"]
}`;

      const contents = [];
      if (imageBase64) {
        // Strip out metadata header if present
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
        contents.push({
          inlineData: {
            mimeType: "image/png",
            data: cleanBase64
          }
        });
      }
      contents.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contents,
        config: {
          responseMimeType: "application/json",
        }
      });

      const text = response.text || "{}";
      const parsed = JSON.parse(text);
      return res.json({ success: true, data: parsed });

    } catch (err: any) {
      console.error('Gemini Skin Scan Failure:', err.message);
      // Fallback below
    }
  }

  // Smart Heuristic Predictor / Mock fallback when Gemini is offline or not configured
  // Based on selections or defaults
  const tones = ['fair', 'light', 'medium', 'olive', 'dark'];
  const types = ['normal', 'oily', 'dry', 'sensitive', 'combination'];

  const finalTone = selectedTone || tones[Math.floor(Math.random() * tones.length)];
  const finalType = selectedType || types[Math.floor(Math.random() * types.length)];

  let details = '';
  let recs: string[] = [];

  if (finalType === 'oily') {
    details = 'Kulit Anda memproduksi sebum berlebih terutama di T-zone. Cocok menggunakan pembersih berformula ringan dan pelembab tipe Gel.';
    recs = ['Centella Asiatica', 'Salicylic Acid', 'Allantoin'];
  } else if (finalType === 'dry') {
    details = 'Kulit Anda kekurangan kelembaban alami dan terasa kencang setelah mencuci muka. Sangat disarankan mempertebal skin barrier.';
    recs = ['Ceramide', 'Blueberry Extract', 'Hyaluronic Acid'];
  } else if (finalType === 'sensitive') {
    details = 'Kulit Anda mudah kemerahan, gatal, atau perih terhadap produk keras. Perlu perlindungan eksklusif anti-inflamasi.';
    recs = ['Allantoin', 'Centella Asiatica', 'Panthenol'];
  } else if (finalType === 'combination') {
    details = 'Kulit Anda berminyak di sebagian area (seperti dahi dan hidung) namun kering di area pipi. Perlu produk seimbang.';
    recs = ['Niacinamide', 'Ceramide', 'Pomegranate'];
  } else {
    details = 'Kulit Anda seimbang, tidak terlalu kering dan berminyak. Tetap pertahankan proteksi terhadap radikal bebas.';
    recs = ['Niacinamide', 'Vitamin C', 'Ceramide'];
  }

  // Format tone display text
  const toneDisplay = finalTone.charAt(0).toUpperCase() + finalTone.slice(1) + ' Skin';
  const typeDisplay = finalType.charAt(0).toUpperCase() + finalType.slice(1);

  res.json({
    success: true,
    data: {
      skinTone: toneDisplay,
      skinType: typeDisplay,
      details: details,
      recs: recs
    }
  });
});

// AI Skincare Routine (14 Days Calibration Engine)
app.post('/api/ai/skincare-routine', async (req, res) => {
  const { ownedProductIds } = req.body;

  // Map product IDs to their full objects
  const ownedProducts = DB_PRODUCTS.filter(p => ownedProductIds.includes(p.id));

  const runWithGemini = async () => {
    if (!ai) return null;
    try {
      const prompt = `Buatkan jadwal rutinitas skincare selama 14 hari berdasarkan daftar produk Glad2Glow berikut:
${ownedProducts.map(p => `- ${p.name} (Bahan aktif: ${p.activeIngredients.join(', ')}, Jenis: ${p.tag})`).join('\n')}

PERATURAN PENTING:
- Sediakan urutan pemakaian yang benar (Pagi/Malam).
- Hindari konflik bahan aktif: Vitamin C (Jeju Tangerine) dan Retinol (Peach Retinol) tidak boleh digunakan di slot waktu yang sama. Retinol hanya digunakan pada malam hari, disarankan 2-3 kali seminggu untuk pemula. Vitamin C disarankan pagi hari dan gunakan sunscreen minimal SPF 30+ (Ultra Light Sunscreen) setelahnya.
- Berikan output berupa JSON yang berisikan rincian ringkas per hari dari Day 1 hingga Day 14. Format JSON wajib mengikuti skema ini:
{
  "summary": "Analisis kecocokan produk yang dimiliki ...",
  "schedule": [
    {
      "day": 1,
      "morning": ["Produk A", "Produk B"],
      "evening": ["Produk C", "Produk D"],
      "note": "Catatan khusus hari ini"
    },
    ... sampai day 14
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });
      return JSON.parse(response.text || '{}');
    } catch (e) {
      console.error('Gemini Routine Generator Failed:', e);
      return null;
    }
  };

  const geminiResult = await runWithGemini();
  if (geminiResult) {
    return res.json({ success: true, data: geminiResult });
  }

  // Heuristic Routine fallback
  // Generate a realistic, safe 14-day schedule that looks beautiful and professional
  const schedule = [];
  const activeConflictWarnings: string[] = [];

  const hasRetinol = ownedProducts.some(p => p.activeIngredients.map(a => a.toLowerCase()).includes('retinol'));
  const hasVitaminC = ownedProducts.some(p => p.activeIngredients.map(a => a.toLowerCase()).includes('vitamin c') || p.activeIngredients.map(a => a.toLowerCase()).includes('vita c'));
  const hasSunscreen = ownedProducts.some(p => p.tag.toLowerCase() === 'sunscreen');

  if (hasRetinol && hasVitaminC) {
    activeConflictWarnings.push('Sistem mendeteksi Anda memiliki Retinol & Vitamin C. Aturan: Gunakan Vitamin C di Pagi hari + Sunscreen, dan Retinol di Malam hari secara berkala (jangan dicampur langsung!).');
  } else if (hasRetinol && !hasSunscreen) {
    activeConflictWarnings.push('Peringatan: Anda memakai Retinol tapi belum memilih Sunscreen. Kulit rentan iritasi matahari di pagi hari tanpa sunscreen.');
  }

  const morningBase = ownedProducts.filter(p => {
    const ltag = p.tag.toLowerCase();
    const lspec = p.name.toLowerCase();
    return ltag !== 'sunscreen' && !lspec.includes('retinol') && lspec.includes('moisturizer') || lspec.includes('serum') && !lspec.includes('retinol');
  }).map(p => p.name);

  const eveningBase = ownedProducts.filter(p => !p.name.toLowerCase().includes('sunscreen')).map(p => p.name);

  // We construct day by day schedule
  for (let d = 1; d <= 14; d++) {
    const morningList = [];
    const eveningList = [];

    // Basic morning cleanser / serum / cream
    const vitCProd = ownedProducts.find(p => p.activeIngredients.map(a => a.toLowerCase()).includes('vitamin c') || p.name.toLowerCase().includes('vita c'));
    const normalSerum = ownedProducts.find(p => p.tag === 'Serum' && !p.name.toLowerCase().includes('retinol') && !p.name.toLowerCase().includes('vita c'));
    const moisturizer = ownedProducts.find(p => p.tag === 'Moisturizer' && !p.name.toLowerCase().includes('retinol'));
    const sunscreen = ownedProducts.find(p => p.tag === 'Sunscreen');
    const retinolMoisturizer = ownedProducts.find(p => p.name.toLowerCase().includes('retinol'));

    // Morning Routine assembly
    if (vitCProd) {
      morningList.push(vitCProd.name);
    } else if (normalSerum) {
      morningList.push(normalSerum.name);
    }
    if (moisturizer) morningList.push(moisturizer.name);
    if (sunscreen) morningList.push(sunscreen.name);

    // Evening Routine assembly - Retinol cycle every 3 days (e.g., day 1, 4, 7, 10, 13)
    const isRetinolNight = d % 3 === 1 && retinolMoisturizer;

    if (isRetinolNight && retinolMoisturizer) {
      // Gentle night, simple repair moisturizer before/after retinol is best, or just the peach retinol itself
      const barrierRepair = ownedProducts.find(p => p.activeIngredients.includes('Ceramide') && p.id !== retinolMoisturizer.id);
      if (barrierRepair) eveningList.push(barrierRepair.name);
      eveningList.push(retinolMoisturizer.name);
    } else {
      // Normal hydrating night
      const acneSerum = ownedProducts.find(p => p.activeIngredients.includes('Salicylic Acid'));
      const hydratingMoisturizer = ownedProducts.find(p => p.activeIngredients.includes('Centella Asiatica') || p.activeIngredients.includes('Ceramide'));
      
      if (acneSerum) eveningList.push(acneSerum.name);
      else if (normalSerum) eveningList.push(normalSerum.name);

      if (hydratingMoisturizer) eveningList.push(hydratingMoisturizer.name);
      else if (moisturizer) eveningList.push(moisturizer.name);
    }

    schedule.push({
      day: d,
      morning: morningList.length > 0 ? morningList : ['Membasuh wajah dengan air bersih'],
      evening: eveningList.length > 0 ? eveningList : ['Pembersih wajah ringan & pelembab basic'],
      note: isRetinolNight 
        ? 'Malam Eksfoliasi & Anti-Aging: Mengaplikasikan Glad2Glow Peach Retinol secara tipis dan merata.' 
        : 'Fokus Hidrasi & Memperkuat Skin Barrier untuk menyembuhkan tekstur kulit.'
    });
  }

  const analysisSummary = `Sistem MVP mengidentifikasi ${ownedProducts.length} produk Glad2Glow di lemari Anda. ${activeConflictWarnings.join(' ')} Jadwal 14 hari ini didesain aman, memisahkan bahan aktif yang berlawanan, dan mengoptimalkan siklus retinol.`;

  res.json({
    success: true,
    data: {
      summary: analysisSummary,
      schedule: schedule
    }
  });
});

// AI Makeup Recommendations API
app.post('/api/ai/makeup-recs', async (req, res) => {
  const { ownedProductIds, skinTone, skinType } = req.body;

  const ownedProducts = DB_PRODUCTS.filter(p => ownedProductIds.includes(p.id));

  // If gemini is available
  if (ai) {
    try {
      const prompt = `Berikan rekomendasi langkah-langkah makeup lengkap dan tips kecantikan berdasarkan data berikut:
- Tipe Kulit: ${skinType || 'Tidak disebutkan'}
- Skin Tone: ${skinTone || 'Tidak disebutkan'}
- Produk makeup Glad2Glow yang dimiliki pengguna saat ini: ${ownedProducts.map(p => p.name).join(', ')}

PERATURAN:
- Buat langkah tutorial riasan yang berfase (Preparation, Base, Accent, & Touch-up).
- Sebutkan produk Glad2Glow mana yang harus dipakai pada langkah berapa.
- Berikan tips makeup khusus untuk skin tone ${skinTone || 'Medium'} dan tipe kulit ${skinType || 'Normal/Kombinasi'}.
- Sediakan output dalam format JSON:
{
  "steps": [
    { "phase": "Preparation", "desc": "..." },
    { "phase": "Base", "desc": "..." },
    { "phase": "Accent", "desc": "..." },
    { "phase": "Final Touch", "desc": "..." }
  ],
  "tips": ["Tips 1...", "Tips 2..."]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });
      return res.json({ success: true, data: JSON.parse(response.text || '{}') });

    } catch (err) {
      console.error('Gemini Makeup Recs Failed:', err);
    }
  }

  // Backup Deterministic/Heuristic predictor matching cushions and lip balms
  const steps = [
    {
      phase: '1. Skin Preparation',
      desc: 'Cuci muka dengan bersih, aplikasikan moisturizer gel Glad2Glow (Blueberry atau Centella) untuk menghidrasi kulit agar makeup menempel prima dan tidak mengalami dry patches.'
    },
    {
      phase: '2. Protection Base',
      desc: 'Gunakan Glad2Glow SPF 50 Ultra Light Sunscreen secara merata. Ini sangat penting melindungi kulit sekaligus bertindak sebagai primer pengunci yang ringan.'
    },
    {
      phase: '3. Coverage Base',
      desc: ownedProducts.some(p => p.tag === 'Cushion')
        ? 'Tap manja Glad2Glow Makeup Cover Cushion ke seluruh area muka. Tekan merata terutama di area kemerahan atau bekas jerawat. Formula Niacinamide-nya menjaga kecerahan.'
        : 'Aplikasikan cushion atau foundation tipis-tipis di wajah Anda (seperti Glad2Glow Cover Cushion yang disarankan dibeli).'
    },
    {
      phase: '4. Lip Accent',
      desc: ownedProducts.some(p => p.tag === 'Lip Balm')
        ? 'Sentuhan akhir yang dewy dengan mengoleskan Glad2Glow Velvet Lip Matte Balm. Menghidrasi bibir dengan vitamin E sekaligus memberi rona segar natural.'
        : 'Gunakan tint bibir alami atau lip balm pelembab Glad2Glow Velvet Lip Balm agar hasil makeup terlihat segar dan sehat.'
    }
  ];

  const tips = [
    `Untuk skin tone ${skinTone || 'Light/Medium'}, pilih warna cushion berkategori Beige atau Sand agar menghindari abu-abu di wajah.`,
    `Tipe kulit ${skinType || 'Kombinasi'} disarankan melakukan set bedak tabur tipis di daerah T-Zone saja agar menjaga tampilan semi-matte dewy khas Glad2Glow.`
  ];

  res.json({
    success: true,
    data: {
      steps: steps,
      tips: tips
    }
  });
});

// AI Chatbot API
app.post('/api/ai/chat', async (req, res) => {
  const { messages } = req.body;
  const userText = messages[messages.length - 1]?.text || '';

  if (ai) {
    try {
      const systemInstruction = `Anda adalah asisten virtual resmi Glad2Glow Cosmetics yang ramah, berpengetahuan tinggi, dan penuh empati.
Glad2Glow terkenal dengan produk skincarenya yang terjangkau, berteknologi barrier-repair (Blueberry Ceramide), calming (Centella Allantoin), dan brightening (Pomegranate Niacinamide, Jeju Tangerine Vit C, Peach Retinol, Ultra Light Sunscreen), serta produk makeup minimalis modern (Makeup Cover Cushion, Lip Matte Balm).

Instruksi Anda:
1. Jawab pertanyaan pengguna seputar skincare, jerawat, jenis kulit, urutan rutinitas, dan makeup secara ramah dalam Bahasa Indonesia yang kasual tapi sopan.
2. Selalu tawarkan produk Glad2Glow yang relevan sebagai solusi alami mereka!
3. Jangan sebutkan brand lain di luar Glad2Glow.
4. Jawablah secara ringkas dan mudah dimengerti.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: userText,
        config: {
          systemInstruction: systemInstruction,
        }
      });

      return res.json({ success: true, text: response.text });

    } catch (err: any) {
      console.error('Gemini Chatbot Error:', err.message);
    }
  }

  // Fallback chatbot responses directly tied to skincare or glad2glow keywords
  const promptLower = userText.toLowerCase();
  let replyText = 'Halo! Saya asisten kecantikan Glad2Glow. Ada yang bisa saya bantu hari ini tentang kulit sehat berkilau Anda?';

  if (promptLower.includes('jerawat') || promptLower.includes('acne') || promptLower.includes('bruntusan')) {
    replyText = 'Aduh, jerawat memang mengganggu ya! Tenang, Glad2Glow punya solusinya: kamu bisa kombinasikan "Centella Salicylic Acid Power Acne Serum" dengan "Centella Allantoin Soothing Gel Moisturizer" untuk mendamaikan jerawat meradang dan mengontrol sebum berlebih. Jangan lupa sunscreen di pagi hari ya!';
  } else if (promptLower.includes('barrier') || promptLower.includes('kering') || promptLower.includes('iritasi') || promptLower.includes('kusam')) {
    replyText = 'Untuk kulit kering kekuningan atau skin barrier yang sedang mengelupas, andalan terbaik kita adalah "Glad2Glow Blueberry 5% Ceramide Moisturizer" yang dikombinasikan dengan "Pomegranate 5% Niacinamide Moisturizer" guna merestorasi barrier sekaligus memberi nutrisi cerah glowing!';
  } else if (promptLower.includes('shopee') || promptLower.includes('beli') || promptLower.includes('harga')) {
    replyText = 'Kamu bisa langsung membeli produk favorit Glad2Glow di Shopee Official Store kami lewat tombol keranjang belanja di dashboard di atas! Dijamin 100% original.';
  } else if (promptLower.includes('retinol') || promptLower.includes('anti aging') || promptLower.includes('umur')) {
    replyText = 'Retinol bekerja fantastis untuk regenerasi kulit! Glad2Glow memiliki "Peach Retinol Moisturizer" yang sangat ramah pemula. Harap gunakan hanya di malam hari 2-3x seminggu, dan pastikan memakai sunscreen SPF 50 di keesokan paginya.';
  }

  res.json({ success: true, text: replyText });
});

// Route to download Laravel 11 codebase files bundled as ZIP
app.get('/api/download-laravel', (req, res) => {
  try {
    const laravelDir = path.join(process.cwd(), 'laravel-version');
    if (!fs.existsSync(laravelDir)) {
      return res.status(404).json({ success: false, message: 'Direktori Laravel tidak ditemukan.' });
    }

    const zip = new AdmZip();
    zip.addLocalFolder(laravelDir);
    const zipBuffer = zip.toBuffer();

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename=glad2glow-laravel-code.zip');
    return res.end(zipBuffer);
  } catch (err: any) {
    console.error('Error serving Laravel ZIP:', err);
    return res.status(500).json({ success: false, message: 'Gagal merangkum file ZIP: ' + err.message });
  }
});

// Host Vite / Client Single Page Application serving
if (process.env.NODE_ENV !== 'production') {
  createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  }).then((vite) => {
    app.use(vite.middlewares);
    
    // Serve index.html for undefined routes in dev (SPA behavior)
    app.get('*', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'index.html'));
    });
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server is booting on port ${PORT} in Development...`);
    });
  }).catch((err) => {
    console.error('Failed to boot Vite server:', err);
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server runs on port ${PORT} in Production mode!`);
  });
}
