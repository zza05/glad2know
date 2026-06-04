import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ShoppingBag, 
  User, 
  Info, 
  Phone, 
  ShieldCheck, 
  Camera, 
  RefreshCw, 
  Check, 
  AlertTriangle, 
  ChevronRight, 
  ChevronLeft, 
  Plus, 
  MessageSquare, 
  X, 
  Send, 
  Calendar, 
  MapPin, 
  Mail, 
  Heart, 
  Eye, 
  Filter, 
  CheckSquare, 
  Square,
  Lock,
  Compass,
  CornerDownRight,
  BookOpen,
  HelpCircle,
  FileText,
  Download,
  FileCode
} from 'lucide-react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import { Product, PromoBanner, UserProfile, ScanSkinResult, ChatMessage } from './types';

export default function App() {
  // Navigation & Authentication State
  const [currentTab, setTab] = useState<string>('catalog');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [currentAdmin, setCurrentAdmin] = useState<{ id: string; fullName: string; email: string; role: string } | null>(null);
  
  // Modals
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Register Form States
  const [regEmail, setRegEmail] = useState<string>('');
  const [regName, setRegName] = useState<string>('');
  const [regGender, setRegGender] = useState<'Laki-laki' | 'Perempuan'>('Perempuan');
  const [regAge, setRegAge] = useState<number>(20);
  const [regSkinType, setRegSkinType] = useState<string>('');
  const [regSkinTone, setRegSkinTone] = useState<string>('');
  const [regAddress, setRegAddress] = useState<string>('');

  // Login Email State
  const [loginEmail, setLoginEmail] = useState<string>('');

  // Catalog, Banner, Profile State
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [currentBannerIdx, setCurrentBannerIdx] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'skincare' | 'makeup'>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');

  // Owned products check
  const [ownedProducts, setOwnedProducts] = useState<string[]>([]);

  // AI Recommendation engine state
  const [skinParams, setSkinParams] = useState<ScanSkinResult>({
    skinTone: undefined,
    skinType: undefined,
    details: undefined,
    recs: []
  });
  
  // Interactive Custom Sandbox & Face Spot Mapping states
  const [aiRecMode, setAiRecMode] = useState<'spots' | 'webcam' | 'sandbox'>('spots');
  const [activeFaceSpot, setActiveFaceSpot] = useState<string>('forehead');
  const [sebumLevel, setSebumLevel] = useState<number>(45);
  const [moistureLevel, setMoistureLevel] = useState<number>(55);
  const [selectedDayDetail, setSelectedDayDetail] = useState<any | null>(null);
  const [completedRoutineDays, setCompletedRoutineDays] = useState<number[]>([]);

  // Pre-defined clickable face hotspot zones
  const faceSpots = [
    {
      id: 'forehead',
      label: 'Dahi / T-Zone (Minyak Tinggi & Blackheads)',
      x: '50%',
      y: '16%',
      desc: 'Zon terpadat kelenjar minyak wajah. Rentan terhadap penyumbatan pori-pori, bruntusan kecil, dan tumpukan minyak berlebih.',
      sebum: 80,
      moisture: 35,
      recType: 'oily',
      solution: 'Gunakan Centella Salicylic Acid Gel Cleanser dan Jeju Tangerine Serum untuk mencerahkan dan merapatkan pori.'
    },
    {
      id: 'cheeks',
      label: 'Pipi Kiri & Kanan (Mudah Kering & Sensitif)',
      x: '28%',
      y: '48%',
      desc: 'Memiliki lapisan barrier lebih tipis. Sangat rentan mengalami dehidrasi trans-epidermal (kulit mengisut, gatal atau kemerahan).',
      sebum: 20,
      moisture: 42,
      recType: 'dry',
      solution: 'Rekomendasi Utama: Blueberry 5% Ceramide Moisturizer tebal untuk mengunci air dan menenangkan kemerahan.'
    },
    {
      id: 'nose',
      label: 'Hidung & Pori-pori (Tekstur Sebum Tebal)',
      x: '50%',
      y: '44%',
      desc: 'Daerah kelenjar minyak paling menonjol. Paling sering tertumpuk kotoran, sebum teroksidasi, dan komedo hitam.',
      sebum: 90,
      moisture: 30,
      recType: 'combination',
      solution: 'Lakukan eksfoliasi lembut dengan Peach Retinol Serum malam hari dilanjutkan Blueberry Moisturizer.'
    },
    {
      id: 'chin',
      label: 'Dagu (Jerawat Hormonal & Kulit Mengelupas)',
      x: '50%',
      y: '78%',
      desc: 'Mengalami fluktuasi hormon bulanan, menyebabkan sebum padat dan kulit meradang gatal di atas garis rahang.',
      sebum: 65,
      moisture: 45,
      recType: 'sensitive',
      solution: 'Fokus pada pembersih pH seimbang yang lembut, kurangi bahan iritatif tinggi, imbangi dengan Moisturizer Ceramide.'
    }
  ];

  // Dynamic sliders calculator for real-time visual sandbox feedback
  const getDynamicSandboxType = (sebum: number, moisture: number) => {
    if (sebum > 65 && moisture < 45) {
      return {
        type: 'Kulit Berminyak & Dehidrasi (Combination / Acne-prone)',
        colorClass: 'bg-amber-500',
        textColor: 'text-amber-800',
        borderColor: 'border-amber-200',
        badgeBg: 'bg-amber-50',
        avatarBg: 'bg-gradient-to-tr from-amber-400 to-rose-400',
        desc: 'Produksi sebum (minyak) tinggi sementara hidrasi air di rona terdalam sangat tipis. Ciri khas T-zone mengkilap tapi pipi terkelupas.',
        recs: ['Salicylic Acid', 'Centella Asiatica', 'Niacinamide'],
        products: ['Centella Salicylic Acid Gel Cleanser', 'Blueberry Ceramide Gel']
      };
    } else if (sebum > 60) {
      return {
        type: 'Kulit Sangat Berminyak (Oily Skin)',
        colorClass: 'bg-orange-500',
        textColor: 'text-orange-800',
        borderColor: 'border-orange-200',
        badgeBg: 'bg-orange-50',
        avatarBg: 'bg-gradient-to-tr from-yellow-400 to-orange-500 animate-pulse',
        desc: 'Minyak berlebih membanjiri dahi dan hidung, membuat pori-pori nampak membesar dan kulit rentan terserang bakteri jerawat.',
        recs: ['Salicylic Acid', 'Allantoin', 'Centella'],
        products: ['Centella Salicylic Acid Gel Cleanser', 'Peach Retinol Serum']
      };
    } else if (moisture < 35 && sebum < 30) {
      return {
        type: 'Kulit Kering Bersisik (Dry Skin / Dehydrated)',
        colorClass: 'bg-yellow-600',
        textColor: 'text-yellow-800',
        borderColor: 'border-yellow-200',
        badgeBg: 'bg-yellow-50',
        avatarBg: 'bg-gradient-to-tr from-orange-300 to-amber-600',
        desc: 'Wajah kekurangan sebum and pasokan air. Kulit nampak layu, kusam, kencang ditarik setelah mandi, serta rentan kerutan dini.',
        recs: ['Ceramide', 'Hyaluronic Acid', 'Blueberry Extract'],
        products: ['Blueberry 5% Ceramide Moisturizer', 'Ultra Light Sunscreen']
      };
    } else if (sebum < 30 && moisture > 65) {
      return {
        type: 'Kulit Sensitif Kemerahan (Reactive Sensitive Skin)',
        colorClass: 'bg-rose-500',
        textColor: 'text-rose-800',
        borderColor: 'border-rose-200',
        badgeBg: 'bg-rose-50',
        avatarBg: 'bg-gradient-to-tr from-rose-400 via-pink-500 to-red-400 animate-pulse',
        desc: 'Sangat reaktif terhadap perubahan cuaca atau bahan aktif agresif. Skin barrier terganggu dan gampang gatal perih.',
        recs: ['Panthenol', 'Allantoin', 'Centella Asiatica'],
        products: ['Blueberry 5% Ceramide Moisturizer']
      };
    } else {
      return {
        type: 'Kulit Sehat Sempurna (Normal Dewy Skin)',
        colorClass: 'bg-emerald-500',
        textColor: 'text-emerald-800',
        borderColor: 'border-emerald-200',
        badgeBg: 'bg-emerald-50',
        avatarBg: 'bg-gradient-to-tr from-emerald-450 to-rose-300',
        desc: 'Keseimbangan prima antara kadar minyak pelindung dan kadar air antipenguapan. Barrier prima, kulit terasa kenyal bercahaya.',
        recs: ['Niacinamide', 'Ceramide', 'Vitamin C'],
        products: ['Jeju Tangerine Serum', 'Blueberry 5% Ceramide Moisturizer', 'Ultra Light Sunscreen']
      };
    }
  };
  
  // Scanner state
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [selectedScanTone, setSelectedScanTone] = useState<string>('light');
  const [selectedScanType, setSelectedScanType] = useState<string>('combination');
  const [scanningEffect, setScanningEffect] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<ScanSkinResult | null>(null);
  
  // 14 days skincare routine schedule state
  const [loadingSchedule, setLoadingSchedule] = useState<boolean>(false);
  const [routineSchedule, setRoutineSchedule] = useState<{
    summary: string;
    schedule: Array<{ day: number; morning: string[]; evening: string[]; note: string }>;
  } | null>(null);

  // Makeup recommendations guide state
  const [loadingMakeup, setLoadingMakeup] = useState<boolean>(false);
  const [makeupRecs, setMakeupRecs] = useState<{
    steps: Array<{ phase: string; desc: string }>;
    tips: string[];
  } | null>(null);

  // Chatbot State
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'bot-init',
      sender: 'bot',
      text: 'Halo Glowers! ✨ Saya asisten kecantikan AI Glad2Glow. Ada yang bisa saya bantu terkait scan warna & tipe kulit, urutan rutinitas skincare, atau produk kecantikan hari ini?',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // Admin Panel states
  const [newProductName, setNewProductName] = useState<string>('');
  const [newProductCategory, setNewProductCategory] = useState<'skincare' | 'makeup'>('skincare');
  const [newProductTag, setNewProductTag] = useState<string>('Moisturizer');
  const [newProductPrice, setNewProductPrice] = useState<number>(39000);
  const [newProductOriginalPrice, setNewProductOriginalPrice] = useState<number>(89000);
  const [newProductDesc, setNewProductDesc] = useState<string>('');
  const [newProductBenefits, setNewProductBenefits] = useState<string>('');
  const [newProductIngredients, setNewProductIngredients] = useState<string>('');
  const [newProductImage, setNewProductImage] = useState<string>('');
  const [newProductShopee, setNewProductShopee] = useState<string>('');

  const [newBannerTitle, setNewBannerTitle] = useState<string>('');
  const [newBannerDiscount, setNewBannerDiscount] = useState<string>('');
  const [newBannerDesc, setNewBannerDesc] = useState<string>('');
  const [newBannerImage, setNewBannerImage] = useState<string>('');
  const [newBannerLink, setNewBannerLink] = useState<string>('');

  const [newAdminName, setNewAdminName] = useState<string>('');
  const [newAdminEmail, setNewAdminEmail] = useState<string>('');

  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>([]);

  // Feedback Notifications
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isDownloadingLaravel, setIsDownloadingLaravel] = useState<boolean>(false);

  // References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Show visual message 
  const triggerToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Asynchronous dynamic ZIP compiler & downloader for Laravel files
  const handleDownloadLaravelZip = async () => {
    setIsDownloadingLaravel(true);
    triggerToast('Sedang menghimpun arsip kode Laravel 11.zip...', 'info');
    try {
      const response = await fetch('/api/download-laravel');
      if (!response.ok) {
        throw new Error('Gagal mengunduh berkas ZIP dari server API');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'glad2glow-laravel-code.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      
      triggerToast('Arsip Laravel 11 ZIP Berhasil Diunduh! 🌸', 'success');
    } catch (err: any) {
      triggerToast('Gagal mengunduh: ' + err.message, 'error');
    } finally {
      setIsDownloadingLaravel(false);
    }
  };

  // Load Catalog items on Mount
  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(res => {
        if (res.success) setProducts(res.data);
      })
      .catch(e => console.error('Error fetching products', e));

    fetch('/api/banners')
      .then(r => r.json())
      .then(res => {
        if (res.success) setBanners(res.data);
      })
      .catch(e => console.error('Error fetching banners', e));

    const cachedUser = localStorage.getItem('g2g_user');
    const cachedAdmin = localStorage.getItem('g2g_admin');
    if (cachedUser) {
      const parsed = JSON.parse(cachedUser);
      setCurrentUser(parsed);
      setSkinParams({
        skinTone: parsed.skinTone,
        skinType: parsed.skinType,
        details: parsed.skinType ? `Sesuai profil terdaftar Anda, tipe kulit Anda adalah ${parsed.skinType}.` : undefined,
        recs: []
      });
      if (parsed.savedProducts) {
        setOwnedProducts(parsed.savedProducts);
      }
    } else if (cachedAdmin) {
      setCurrentAdmin(JSON.parse(cachedAdmin));
    }
  }, []);

  // Sync users and admins for Admin Panel lists
  useEffect(() => {
    if (currentAdmin) {
      fetch('/api/users')
        .then(r => r.json())
        .then(res => {
          if (res.success) setRegisteredUsers(res.data);
        });

      fetch('/api/admins')
        .then(r => r.json())
        .then(res => {
          if (res.success) setAdminUsers(res.data);
        });
    }
  }, [currentAdmin]);

  // Bottom scroll chat box automatically
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, chatOpen]);

  // Rotator Banner Animation Interval
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBannerIdx(prev => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [banners]);

  // Handle Login Event
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      triggerToast('Alamat email harus diisi!', 'error');
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail })
      });
      const data = await response.json();

      if (data.success) {
        triggerToast(data.message || 'Selamat datang kembali!', 'success');
        setShowAuthModal(false);
        setLoginEmail('');

        if (data.role === 'admin') {
          setCurrentAdmin(data.data);
          setCurrentUser(null);
          localStorage.setItem('g2g_admin', JSON.stringify(data.data));
          localStorage.removeItem('g2g_user');
          setTab('admin');
        } else {
          setCurrentUser(data.data);
          setCurrentAdmin(null);
          localStorage.setItem('g2g_user', JSON.stringify(data.data));
          localStorage.removeItem('g2g_admin');
          setTab('catalog');
          if (data.data.skinType || data.data.skinTone) {
            setSkinParams({
              skinTone: data.data.skinTone,
              skinType: data.data.skinType,
              details: `Tersinkronisasi dengan profil: ${data.data.skinType || 'belum scan'} / ${data.data.skinTone || 'belum scan'}`
            });
          }
          if (data.data.savedProducts) {
            setOwnedProducts(data.data.savedProducts);
          }
        }
      } else {
        triggerToast(data.message || 'Login gagal, periksa email Anda.', 'error');
      }
    } catch (err) {
      triggerToast('Gagal terhubung ke server autentikasi.', 'error');
    }
  };

  // Handle Register Event
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail || !regName || !regAge) {
      triggerToast('Harap lengkapi semua field bertanda bintang (*)!', 'error');
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regEmail,
          fullName: regName,
          gender: regGender,
          age: regAge,
          skinType: regSkinType || undefined,
          skinTone: regSkinTone || undefined,
          address: regAddress
        })
      });
      const data = await response.json();

      if (data.success) {
        triggerToast(data.message || 'Akun berhasil dibuat! Silakan login.', 'success');
        setAuthMode('login');
        setLoginEmail(regEmail);
        setRegEmail('');
        setRegName('');
        setRegAddress('');
      } else {
        triggerToast(data.message || 'Registrasi gagal.', 'error');
      }
    } catch (err) {
      triggerToast('Gagal memproses registrasi.', 'error');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentAdmin(null);
    setOwnedProducts([]);
    setRoutineSchedule(null);
    setMakeupRecs(null);
    localStorage.removeItem('g2g_user');
    localStorage.removeItem('g2g_admin');
    triggerToast('Anda telah keluar dari aplikasi.', 'info');
    setTab('catalog');
  };

  const handleToggleOwnedProduct = (productId: string) => {
    let updated: string[];
    if (ownedProducts.includes(productId)) {
      updated = ownedProducts.filter(id => id !== productId);
    } else {
      updated = [...ownedProducts, productId];
    }
    setOwnedProducts(updated);

    if (currentUser) {
      const updatedUser = { ...currentUser, savedProducts: updated };
      setCurrentUser(updatedUser);
      localStorage.setItem('g2g_user', JSON.stringify(updatedUser));

      fetch(`/api/users/${encodeURIComponent(currentUser.email)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedProducts: updated })
      }).catch(e => console.error(e));
    }
  };

  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.warn('Camera blocked or unavailable, using fallback simulator UI.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCapturing(false);
  };

  const captureAndAnalyzeSkin = async () => {
    setScanningEffect(true);
    let capturedImageBase64 = null;

    if (videoRef.current && canvasRef.current) {
      try {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          capturedImageBase64 = canvas.toDataURL('image/png');
        }
      } catch (err) {
        console.error('Failed to snapshot video stream', err);
      }
    }

    stopCamera();

    try {
      const response = await fetch('/api/ai/scan-skin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: capturedImageBase64,
          selectedTone: selectedScanTone,
          selectedType: selectedScanType
        })
      });
      const res = await response.json();

      if (res.success && res.data) {
        setScanResult(res.data);
        
        const toneKeyMap: any = {
          'Fair Skin': 'fair',
          'Light Skin': 'light',
          'Medium Skin': 'medium',
          'Olive Skin': 'olive',
          'Dark Skin': 'dark'
        };
        const typeKeyMap: any = {
          'Oily': 'oily',
          'Dry': 'dry',
          'Sensitive': 'sensitive',
          'Combination': 'combination',
          'Normal': 'normal'
        };

        const resolvedTone = toneKeyMap[res.data.skinTone] || res.data.skinTone?.toLowerCase() || 'light';
        const resolvedType = typeKeyMap[res.data.skinType] || res.data.skinType?.toLowerCase() || 'combination';

        const updatedSkin = {
          skinTone: resolvedTone,
          skinType: resolvedType,
          details: res.data.details,
          recs: res.data.recs
        };
        setSkinParams(updatedSkin);

        if (currentUser) {
          const updatedUser = { 
            ...currentUser, 
            skinTone: resolvedTone, 
            skinType: resolvedType 
          } as UserProfile;
          setCurrentUser(updatedUser);
          localStorage.setItem('g2g_user', JSON.stringify(updatedUser));

          fetch(`/api/users/${encodeURIComponent(currentUser.email)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ skinTone: resolvedTone, skinType: resolvedType })
          }).catch(e => console.error(e));
        }

        triggerToast('Pemindaian AI Berhasil! Tipe & nada warna kulit Anda telah diperbarui.', 'success');
      } else {
        triggerToast('Gagal memproses gambar melalui kecerdasan buatan.', 'error');
      }
    } catch (e) {
      triggerToast('Gagal menganalisis tipe & warna kulit.', 'error');
    } finally {
      setScanningEffect(false);
    }
  };

  const generateSkincareRoutine = async () => {
    if (ownedProducts.length === 0) {
      triggerToast('Harap pilih minimal 1 produk Glad2Glow yang Anda miliki di Katalog terlebih dahulu agar rutinitas dapat dibuat!', 'info');
      setTab('catalog');
      return;
    }

    setLoadingSchedule(true);
    try {
      const response = await fetch('/api/ai/skincare-routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownedProductIds: ownedProducts })
      });
      const data = await response.json();

      if (data.success && data.data) {
        setRoutineSchedule(data.data);
        triggerToast('Jadwal rutinitas skincare 14-Hari berhasil disusun aman!', 'success');
        
        if (currentUser) {
          const stringified = JSON.stringify(data.data);
          const updatedUser = { ...currentUser, savedRoutine: stringified };
          setCurrentUser(updatedUser);
          localStorage.setItem('g2g_user', JSON.stringify(updatedUser));

          fetch(`/api/users/${encodeURIComponent(currentUser.email)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ savedRoutine: stringified })
          }).catch(e => console.error(e));
        }
      } else {
        triggerToast('Gagal menyusun rekomendasi rutinitas.', 'error');
      }
    } catch (e) {
      triggerToast('Error menyusun jadwal rutinitas.', 'error');
    } finally {
      setLoadingSchedule(false);
    }
  };

  const generateMakeupRecommendations = async () => {
    setLoadingMakeup(true);
    try {
      const response = await fetch('/api/ai/makeup-recs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownedProductIds: ownedProducts,
          skinTone: skinParams.skinTone,
          skinType: skinParams.skinType
        })
      });
      const data = await response.json();

      if (data.success && data.data) {
        setMakeupRecs(data.data);
        triggerToast('Langkah tutorial kecantikan Glad2Glow telah selesai disiapkan!', 'success');
      } else {
        triggerToast('Gagal menyusun panduan makeup.', 'error');
      }
    } catch (e) {
      triggerToast('Gagal terhubung dengan makeup AI engine.', 'error');
    } finally {
      setLoadingMakeup(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent, directInputText?: string) => {
    if (e) e.preventDefault();
    const finalMsgText = directInputText || chatInput;
    if (!finalMsgText.trim()) return;

    const userMessage: ChatMessage = {
      id: 'user-' + Date.now(),
      sender: 'user',
      text: finalMsgText,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMessage]);
    
    if (!directInputText) {
      setChatInput('');
    }
    
    setChatLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMessage]
        })
      });
      const data = await response.json();

      if (data.success) {
        setChatMessages(prev => [...prev, {
          id: 'bot-' + Date.now(),
          sender: 'bot',
          text: data.text || 'Maaf, saya sedang merawat kulit barrier saya sebentar. Ada pertanyaan lain, cantik?',
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        throw new Error('Chat failed');
      }
    } catch (err) {
      setChatMessages(prev => [...prev, {
        id: 'bot-' + Date.now(),
        sender: 'bot',
        text: 'Maaf, sinyal asisten AI sedang melemah. Tetap rawat kulitmu dengan Glad2Glow Blueberry Moisturizer ya!',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName || !newProductPrice) {
      triggerToast('Harap isi minimal Nama Produk dan Harga!', 'error');
      return;
    }

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newProductName,
          category: newProductCategory,
          tag: newProductTag,
          price: newProductPrice,
          originalPrice: newProductOriginalPrice,
          description: newProductDesc,
          benefits: newProductBenefits,
          activeIngredients: newProductIngredients,
          image: newProductImage,
          shopeeUrl: newProductShopee
        })
      });
      const data = await response.json();

      if (data.success) {
        triggerToast('Produk Glad2Glow berhasil didaftarkan ke katalog!', 'success');
        setProducts(prev => [data.data, ...prev]);
        setNewProductName('');
        setNewProductDesc('');
        setNewProductBenefits('');
        setNewProductIngredients('');
        setNewProductImage('');
        setNewProductShopee('');
      } else {
        triggerToast(data.message || 'Gagal mendaftarkan produk baru.', 'error');
      }
    } catch (e) {
      triggerToast('Gagal mengunggah data produk.', 'error');
    }
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBannerTitle || !newBannerDiscount || !newBannerDesc) {
      triggerToast('Lengkapi semua field promo banner miring!', 'error');
      return;
    }

    try {
      const response = await fetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newBannerTitle,
          discount: newBannerDiscount,
          description: newBannerDesc,
          image: newBannerImage,
          link: newBannerLink
        })
      });
      const data = await response.json();

      if (data.success) {
        triggerToast('Pamflet promosi berhasil dirilis!', 'success');
        setBanners(prev => [data.data, ...prev]);
        setNewBannerTitle('');
        setNewBannerDiscount('');
        setNewBannerDesc('');
        setNewBannerImage('');
        setNewBannerLink('');
      } else {
        triggerToast(data.message || 'Gagal menyimpan pamflet baru.', 'error');
      }
    } catch (e) {
      triggerToast('Error mengunggah pamflet promosi.', 'error');
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName || !newAdminEmail) {
      triggerToast('Lengkapi nama lengkap dan email admin baru!', 'error');
      return;
    }

    try {
      const response = await fetch('/api/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: newAdminName,
          email: newAdminEmail,
          role: 'Administrator'
        })
      });
      const data = await response.json();

      if (data.success) {
        triggerToast('Profil admin baru berhasil dijadwalkan!', 'success');
        setAdminUsers(prev => [...prev, data.data]);
        setNewAdminName('');
        setNewAdminEmail('');
      } else {
        triggerToast(data.message || 'Gagal menambahkan admin.', 'error');
      }
    } catch (e) {
      triggerToast('Error mendaftarkan admin baru.', 'error');
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.activeIngredients.some(ing => ing.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesTag = tagFilter === 'all' || p.tag.toLowerCase() === tagFilter.toLowerCase();

    return matchesSearch && matchesCategory && matchesTag;
  });

  return (
    <div className="min-h-screen bg-neutral-50/70 font-sans text-neutral-800 antialiased" id="g2g-main-app-container">
      
      {toastMessage && (
        <div 
          className={`fixed right-4 top-20 z-50 flex items-center space-x-2 rounded-xl px-4 py-3 shadow-lg transition-all duration-300 ${
            toastMessage.type === 'error' ? 'bg-red-500 text-white' : 
            toastMessage.type === 'info' ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white'
          }`}
          id="system-notification-toast"
        >
          <Sparkles className="h-5 w-5 animate-pulse" />
          <p className="text-sm font-semibold">{toastMessage.text}</p>
        </div>
      )}

      <Navbar 
        currentTab={currentTab} 
        setTab={setTab} 
        currentUser={currentUser}
        currentAdmin={currentAdmin}
        onLogout={handleLogout}
        onOpenLogin={() => {
          setAuthMode('login');
          setShowAuthModal(true);
        }}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        
        {currentTab === 'catalog' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-8" 
            id="section-catalog-tab"
          >
            
            {banners.length > 0 && (
              <div 
                className="relative overflow-hidden rounded-3xl bg-linear-to-r from-rose-400 to-rose-600 text-white shadow-xl shadow-rose-100/60"
                id="pamphlet-promo-carousel"
              >
                <div className="flex flex-col md:flex-row items-center justify-between p-8 md:p-12 relative z-10">
                  <div className="space-y-4 md:max-w-2xl text-left">
                    <span className="inline-block rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-bold tracking-wider uppercase text-yellow-300">
                      🔥 MEGA DISKON GLAD2GLOW
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                      {banners[currentBannerIdx]?.discount}
                    </h2>
                    <h3 className="text-lg md:text-xl font-bold text-rose-100">
                      {banners[currentBannerIdx]?.title}
                    </h3>
                    <p className="text-xs text-rose-50/90 leading-relaxed">
                      {banners[currentBannerIdx]?.description}
                    </p>
                    <div className="pt-4 flex flex-wrap gap-3">
                      <a 
                        href={banners[currentBannerIdx]?.link || 'https://shopee.co.id'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 rounded-2xl bg-orange-500 hover:bg-orange-600 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-orange-700/30 transition-all hover:scale-105"
                      >
                        <ShoppingBag className="h-4.5 w-4.5" />
                        <span>Klaim Voucher di Shopee</span>
                      </a>
                      <button
                        onClick={() => setTab('ai_recs')}
                        className="inline-flex items-center space-x-2 rounded-2xl bg-white hover:bg-rose-50 px-6 py-3.5 text-sm font-bold text-rose-600 shadow-lg transition-all"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>Coba Rekomendasi AI</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-8 md:mt-0 w-full md:w-80 h-48 md:h-64 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/40">
                    <img 
                      src={banners[currentBannerIdx]?.image}
                      alt="Banner promo"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>

                {banners.length > 1 && (
                  <div className="absolute bottom-4 right-8 flex items-center space-x-2 z-10">
                    <button 
                      onClick={() => setCurrentBannerIdx(p => (p - 1 + banners.length) % banners.length)}
                      className="p-1.5 rounded-full bg-white/20 hover:bg-white/45 text-white transition-all"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => setCurrentBannerIdx(p => (p + 1) % banners.length)}
                      className="p-1.5 rounded-full bg-white/20 hover:bg-white/45 text-white transition-all"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none"></div>
              </div>
            )}

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between bg-white rounded-2xl border border-rose-50 p-6 shadow-xs" id="catalog-controls">
              <div className="relative flex-1 max-w-lg">
                <input
                  type="text"
                  placeholder="Cari Blueberry Moisturizer, Vitamin C, Serum..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 pl-11 text-sm text-gray-800 placeholder-gray-400 focus:border-rose-300 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-rose-200/50 transition-all"
                />
                <Sparkles className="absolute left-3.5 top-3.5 h-4 w-4 text-rose-400 stroke-[2.5]" />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setCategoryFilter('all')}
                  className={`rounded-xl px-4 py-2 border text-xs font-bold transition-all ${
                    categoryFilter === 'all' 
                      ? 'bg-rose-500 text-white border-rose-500 shadow-sm' 
                      : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'
                  }`}
                >
                  Semua Produk
                </button>
                <button
                  onClick={() => setCategoryFilter('skincare')}
                  className={`rounded-xl px-4 py-2 border text-xs font-bold transition-all ${
                    categoryFilter === 'skincare' 
                      ? 'bg-rose-500 text-white border-rose-500 shadow-sm' 
                      : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'
                  }`}
                >
                  🧴 Skincare Glad2Glow
                </button>
                <button
                  onClick={() => setCategoryFilter('makeup')}
                  className={`rounded-xl px-4 py-2 border text-xs font-bold transition-all ${
                    categoryFilter === 'makeup' 
                      ? 'bg-rose-500 text-white border-rose-500 shadow-sm' 
                      : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'
                  }`}
                >
                  💄 Makeup Trend
                </button>
              </div>

              <div className="flex items-center space-x-2 min-w-[150px]">
                <Filter className="h-4 w-4 text-gray-400 shrink-0" />
                <select
                  value={tagFilter}
                  onChange={(e) => setTagFilter(e.target.value)}
                  className="w-full text-xs font-semibold text-gray-600 bg-stone-100 rounded-xl px-3 py-2 border-0 outline-hidden focus:ring-2 focus:ring-rose-300"
                >
                  <option value="all">Semua Jenis Utama</option>
                  <option value="Moisturizer">Moisturizer</option>
                  <option value="Serum">Serum Wajah</option>
                  <option value="Sunscreen">Sunscreen</option>
                  <option value="Cushion">Cushion</option>
                  <option value="Lip Balm">Lip Matte Balm</option>
                </select>
              </div>
            </div>

            <div className="bg-rose-50/60 border border-rose-100/50 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-left space-y-1">
                <h4 className="text-sm font-extrabold text-rose-900 flex items-center">
                  <CheckSquare className="h-4 w-4 text-rose-500 mr-1.5" />
                  Pilih Produk yang Anda Miliki di Rumah
                </h4>
                <p className="text-xs text-rose-700/80">
                  Tandai produk Glad2Glow yang Anda punya untuk menyusun urutan skincare 14 hari bebas kontraindikasi bahan aktif!
                </p>
              </div>
              <div className="bg-white px-3.5 py-1.5 rounded-xl text-center border border-rose-200">
                <span className="text-xs font-extrabold text-rose-600">
                  {ownedProducts.length} Produk Tertandai
                </span>
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div 
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                id="products-catalog-grid"
              >
                {filteredProducts.map((p) => {
                  const isOwned = ownedProducts.includes(p.id);
                  return (
                    <div key={p.id} className="relative group">
                      <button
                        onClick={() => handleToggleOwnedProduct(p.id)}
                        className={`absolute top-14 right-4 z-25 flex items-center space-x-1 rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold shadow-sm transition-all scale-95 origin-right ${
                          isOwned 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-white/95 text-stone-700 border border-neutral-200'
                        }`}
                      >
                        {isOwned ? (
                          <>
                            <CheckSquare className="h-3 w-3" />
                            <span>Milik Saya ✓</span>
                          </>
                        ) : (
                          <>
                            <Square className="h-3 w-3" />
                            <span>Punya Ini?</span>
                          </>
                        )}
                      </button>
                      <ProductCard product={p} />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center text-gray-500 border border-neutral-200">
                <p className="text-sm">Tidak menemukan hasil pas untuk pencarian &quot;{searchQuery}&quot;</p>
              </div>
            )}
          </motion.div>
        )}

        {currentTab === 'ai_recs' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12" id="section-ai-recs-tab">
            <div className="lg:col-span-12 xl:col-span-6 bg-white rounded-3xl border border-rose-100/70 p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-rose-50 pb-5">
                <div className="text-left">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center">
                    <Sparkles className="mr-2 h-5 w-5 text-rose-500 animate-pulse" />
                    Diagnosis Canggih &amp; Pemetaan Wajah
                  </h3>
                  <p className="text-xs text-gray-500">
                    Pilih salah satu fungsionalitas pemetaan atau pengenalan rona wajah di bawah
                  </p>
                </div>

                <div className="flex rounded-xl bg-neutral-150 p-1">
                  <button
                    type="button"
                    onClick={() => setAiRecMode('spots')}
                    className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-black rounded-lg transition-all ${
                      aiRecMode === 'spots' 
                        ? 'bg-white text-rose-600 shadow-xs' 
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    🎯 Spot Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiRecMode('sandbox')}
                    className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-black rounded-lg transition-all ${
                      aiRecMode === 'sandbox' 
                        ? 'bg-white text-rose-600 shadow-xs' 
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    🧪 Sandbox Slider
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiRecMode('webcam')}
                    className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-black rounded-lg transition-all ${
                      aiRecMode === 'webcam' 
                        ? 'bg-white text-rose-600 shadow-xs' 
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    📷 Kamera AI
                  </button>
                </div>
              </div>

              {aiRecMode === 'spots' && (
                <div className="space-y-4 animate-fadeIn">
                  <p className="text-xs text-stone-500 text-left">
                    <strong>Petunjuk:</strong> Klik salah satu tanda (✦) pada peta wajah di bawah untuk melihat analisis kondisi kelenjar sebum, pori-pori, dan solusi produk Glad2Glow secara instan.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-6 items-center">
                    <div className="w-full sm:w-1/2 aspect-square relative rounded-2xl bg-gradient-to-b from-rose-50 to-orange-50/50 border border-rose-100/80 p-4 flex items-center justify-center overflow-hidden h-64">
                      <svg className="w-56 h-56 text-rose-200/50" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
                        <path d="M50,12 C31,12 26,27 26,48 C26,71 36,88 50,88 C64,88 74,71 74,48 C74,27 69,12 50,12 Z" strokeLinecap="round" />
                        <path d="M38,44 C42,44 44,47 44,47" strokeLinecap="round" />
                        <path d="M62,44 C58,44 56,47 56,47" strokeLinecap="round" strokeWidth="1.5" />
                        <path d="M50,44 L50,56 L53,56" strokeLinecap="round" />
                        <path d="M42,68 C46,71 54,71 58,68" strokeLinecap="round" />
                      </svg>

                      {faceSpots.map((spot) => {
                        const isSelected = activeFaceSpot === spot.id;
                        return (
                          <button
                            key={spot.id}
                            type="button"
                            onClick={() => {
                              setActiveFaceSpot(spot.id);
                              setSelectedScanTone('light');
                              setSelectedScanType(spot.recType);
                              setScanResult({
                                skinTone: 'Light-Medium Skin',
                                skinType: spot.recType.charAt(0).toUpperCase() + spot.recType.slice(1) as any,
                                details: spot.desc,
                                recs: spot.id === 'forehead' ? ['Salicylic Acid', 'Centella Asiatica', 'Niacinamide'] :
                                      spot.id === 'cheeks' ? ['Ceramide', 'Blueberry Extract', 'Hyaluronic Acid'] :
                                      spot.id === 'nose' ? ['Salicylic Acid', 'Peach Retinol', 'Pomegranate'] :
                                      ['Panthenol', 'Centella Asiatica', 'Allantoin']
                              });
                              setSkinParams({
                                skinTone: 'light',
                                skinType: spot.recType as any,
                                details: spot.desc,
                                recs: spot.id === 'forehead' ? ['Salicylic Acid', 'Centella Asiatica', 'Niacinamide'] :
                                      spot.id === 'cheeks' ? ['Ceramide', 'Blueberry Extract', 'Hyaluronic Acid'] :
                                      spot.id === 'nose' ? ['Salicylic Acid', 'Peach Retinol', 'Pomegranate'] :
                                      ['Panthenol', 'Centella Asiatica', 'Allantoin']
                              });
                            }}
                            className="absolute transition-transform active:scale-90 z-20"
                            style={{ left: spot.x, top: spot.y, transform: 'translate(-50%, -50%)' }}
                          >
                            <span className="relative flex h-8 w-8 items-center justify-center">
                              {isSelected && (
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                              )}
                              <span className={`relative inline-flex rounded-full h-5 w-5 items-center justify-center border text-[10px] font-black transition-all ${
                                isSelected 
                                  ? 'bg-rose-500 text-white border-rose-600 scale-125 shadow-md shadow-rose-200' 
                                  : 'bg-white text-rose-500 border-rose-200 hover:bg-rose-50'
                              }`}>
                                ✦
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="w-full sm:w-1/2 text-left space-y-3 bg-rose-50/15 p-4 rounded-2xl border border-rose-100/40">
                      {(() => {
                        const spot = faceSpots.find(s => s.id === activeFaceSpot) || faceSpots[0];
                        return (
                          <>
                            <div>
                              <span className="inline-block bg-rose-100 text-rose-700 text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md mb-1 animate-pulse">
                                {spot.id.toUpperCase()} ZONE ACTIVATED
                              </span>
                              <h4 className="text-sm font-black text-gray-900 leading-tight">{spot.label}</h4>
                            </div>
                            <p className="text-xs text-stone-600 leading-relaxed">{spot.desc}</p>
                            
                            <div className="bg-white p-3 rounded-xl border border-rose-100/50 space-y-1">
                              <p className="text-[10px] font-mono font-bold text-rose-500 uppercase">💡 Solusi Utama Glad2Glow:</p>
                              <p className="text-xs text-stone-800 font-semibold leading-relaxed">{spot.solution}</p>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedScanType(spot.recType);
                                triggerToast(`Diagnosa area ${spot.id} berhasil dikunci ke Rekomendasi Rutinitas Anda!`, 'success');
                              }}
                              className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-black rounded-lg transition-all active:scale-98"
                            >
                              Terapkan Solusi ke Jadwal 14 Hari
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {aiRecMode === 'sandbox' && (
                <div className="space-y-4 animate-fadeIn">
                  <p className="text-xs text-stone-500 text-left">
                    Sesuaikan tingkat minyak alami dan kelembapan air di bawah. Kategori kulit akan terdeteksi secara dinamis.
                  </p>

                  <div className="bg-stone-50/80 p-4 rounded-2xl border border-stone-100 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                    <div className="md:col-span-12 space-y-4 text-left">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-bold leading-none">
                          <span className="text-gray-600">Kadar Minyak (Sebum):</span>
                          <span className="font-mono text-orange-500">{sebumLevel}%</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="95"
                          value={sebumLevel}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            setSebumLevel(val);
                            const calc = getDynamicSandboxType(val, moistureLevel);
                            setScanResult({
                              skinTone: 'Light Skin',
                              skinType: calc.type.replace('Skin ', '') as any,
                              details: calc.desc,
                              recs: calc.recs
                            });
                          }}
                          className="w-full accent-orange-400 h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-bold leading-none">
                          <span className="text-gray-600">Kadar Air (Kelembapan):</span>
                          <span className="font-mono text-emerald-500">{moistureLevel}%</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="95"
                          value={moistureLevel}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            setMoistureLevel(val);
                            const calc = getDynamicSandboxType(sebumLevel, val);
                            setScanResult({
                              skinTone: 'Light Skin',
                              skinType: calc.type.replace('Skin ', '') as any,
                              details: calc.desc,
                              recs: calc.recs
                            });
                          }}
                          className="w-full accent-emerald-400 h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {(() => {
                    const stateVal = getDynamicSandboxType(sebumLevel, moistureLevel);
                    return (
                      <div className={`p-4 border rounded-2xl text-left transition-all ${stateVal.badgeBg} ${stateVal.borderColor}`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className={`text-[9px] font-mono font-bold uppercase tracking-wider ${stateVal.textColor}`}>
                            SIMULASI DIAGNOSTIK SANDBOX
                          </span>
                          <span className="h-2 w-2 rounded-full bg-rose-400 animate-pulse"></span>
                        </div>
                        <h4 className="text-sm font-black text-stone-900 leading-tight">{stateVal.type}</h4>
                        <p className="text-xs text-stone-600 leading-relaxed mt-1.5">{stateVal.desc}</p>

                        <div className="mt-3 flex flex-wrap gap-1.5 items-center">
                          <span className="text-[10px] text-zinc-400 font-bold uppercase font-mono">Bahan Aktif:</span>
                          {stateVal.recs.map((r, i) => (
                            <span key={i} className="bg-white/90 border border-neutral-200 px-2 py-0.5 rounded-lg text-[10px] font-black text-stone-700">
                              {r}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 border-t border-dashed border-rose-200/40 pt-3 flex items-center justify-between">
                          <p className="text-[10px] text-stone-400 italic">Cocok dengan: {stateVal.products.join(', ')}</p>
                          <button
                            type="button"
                            onClick={() => {
                              const matchedType = sebumLevel > 65 && moistureLevel < 45 ? 'combination' :
                                                  sebumLevel > 60 ? 'oily' :
                                                  moistureLevel < 35 && sebumLevel < 30 ? 'dry' :
                                                  sebumLevel < 30 && moistureLevel > 65 ? 'sensitive' :
                                                  'normal';
                              setSelectedScanType(matchedType);
                              setSkinParams({
                                skinTone: 'light',
                                skinType: matchedType,
                                details: stateVal.desc,
                                recs: stateVal.recs
                              });
                              triggerToast('Parameter tipe kulit diatur ke: ' + matchedType, 'success');
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-black transition-all"
                          >
                            Terapkan Diagnosa
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {aiRecMode === 'webcam' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="relative rounded-2xl bg-neutral-900 overflow-hidden aspect-video border border-neutral-850 flex flex-col items-center justify-center text-white min-h-[220px]">
                    {isCapturing ? (
                      <video 
                        ref={videoRef} 
                        className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                        playsInline
                        muted
                      />
                    ) : (
                      <div className="text-center p-6 space-y-3">
                        <div className="mx-auto h-12 w-12 rounded-full bg-neutral-800 flex items-center justify-center text-rose-400">
                          <Camera className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-neutral-300">Kamera Muka Dinonaktifkan</p>
                          <p className="text-[10px] text-neutral-500">Gunakan Simulator Pindai atau ijinkan akses kamera</p>
                        </div>
                      </div>
                    )}

                    {(isCapturing || scanningEffect) && (
                      <div className="absolute inset-x-0 top-0 h-1 bg-rose-400 shadow-md shadow-rose-300 animate-bounce transition-all z-20"></div>
                    )}

                    {scanningEffect && (
                      <div className="absolute inset-0 bg-black/60 z-30 flex flex-col items-center justify-center space-y-3">
                        <RefreshCw className="h-8 w-8 text-rose-400 animate-spin" />
                        <p className="text-xs font-mono font-bold text-rose-200">Menganalisis rona sel epidermis...</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 bg-neutral-50 p-4 rounded-2xl">
                    {isCapturing ? (
                      <div className="flex space-x-2 w-full sm:w-auto">
                        <button
                          onClick={captureAndAnalyzeSkin}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1.5 rounded-xl bg-rose-500 text-white font-extrabold text-xs px-4 py-2.5 hover:bg-rose-600 transition-all cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Ambil Gambar</span>
                        </button>
                        <button
                          onClick={stopCamera}
                          className="rounded-xl bg-gray-200 text-gray-700 font-bold text-xs px-3 py-2.5 hover:bg-gray-300 transition-all cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={startCamera}
                        className="inline-flex items-center space-x-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs px-4 py-2.5 transition-all shadow-xs cursor-pointer"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        <span>Hidupkan Kamera</span>
                      </button>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-left">
                      <div>
                        <span className="text-[9px] font-mono text-gray-400 font-extrabold block">SIFAT FALLBACK:</span>
                        <div className="flex space-x-1 select-buttons">
                          <select
                            value={selectedScanTone}
                            onChange={(e) => setSelectedScanTone(e.target.value)}
                            className="text-[10px] bg-white border border-gray-200 rounded px-1.5 py-1 text-gray-700 font-semibold"
                          >
                            <option value="fair">Fair Skin</option>
                            <option value="light">Light Skin</option>
                            <option value="medium">Medium Skin</option>
                            <option value="olive">Olive Skin</option>
                            <option value="dark">Dark Skin</option>
                          </select>
                          <select
                            value={selectedScanType}
                            onChange={(e) => setSelectedScanType(e.target.value)}
                            className="text-[10px] bg-white border border-gray-200 rounded px-1.5 py-1 text-gray-700 font-semibold"
                          >
                            <option value="oily">Oily</option>
                            <option value="dry">Dry</option>
                            <option value="sensitive">Sensitive</option>
                            <option value="combination">Combination</option>
                            <option value="normal">Normal</option>
                          </select>
                        </div>
                      </div>
                      
                      {!isCapturing && (
                        <button
                          onClick={captureAndAnalyzeSkin}
                          className="rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black px-3 py-2 transition-all cursor-pointer"
                        >
                          Pindai Langsubg
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {scanResult && aiRecMode === 'webcam' && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 text-left space-y-3 animate-fadeIn">
                  <div className="flex items-center space-x-2 text-emerald-800">
                    <Check className="h-5 w-5 bg-emerald-500 text-white rounded-full p-0.5" />
                    <h4 className="text-xs font-extrabold font-mono text-emerald-950 uppercase">Hasil Diagnosa AI:</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-3 rounded-xl border border-emerald-100/50">
                      <p className="text-[10px] uppercase font-mono text-gray-400">Klasifikasi Nada Warna</p>
                      <p className="text-xs font-bold text-stone-800">{scanResult.skinTone}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-100/50">
                      <p className="text-[10px] uppercase font-mono text-gray-400">Kondisi Sebum / Tipe</p>
                      <p className="text-xs font-bold text-stone-800">{scanResult.skinType} Skin</p>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed bg-white/70 p-3 rounded-xl border border-emerald-50">
                    {scanResult.details}
                  </p>
                  <div>
                    <p className="text-[10px] text-zinc-400 font-mono font-bold uppercase">Bahan Aktif Rekomendasi:</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {scanResult.recs?.map((ing, i) => (
                        <span key={i} className="text-xs font-extrabold bg-emerald-100/80 text-emerald-800 rounded px-2.5 py-1">
                          🍀 {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-12 xl:col-span-6 bg-white rounded-3xl border border-rose-100/70 p-6 shadow-xs space-y-6 text-left">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                  <Calendar className="h-5 w-5 text-rose-500 mr-2" />
                  Rencana Rutinitas 14 Hari
                </h3>
                <p className="text-xs text-gray-500">
                  Sistem otomatis memisahkan pemakaian Vitamin C di Pagi hari dan Retinol khusus di Malam hari guna menghibdari kemerahan.
                </p>
              </div>

              <div className="bg-rose-50/50 rounded-2xl p-4 border border-rose-100 space-y-3">
                <h4 className="text-xs font-bold text-rose-950 flex items-center">
                  <AlertTriangle className="h-4 w-4 text-rose-500 mr-1" />
                  Aturan Keamanan Formula (Anti-Breakout):
                </h4>
                <ul className="text-xs text-rose-800 space-y-1 list-disc pl-4 leading-relaxed">
                  <li><strong>Vitamin C (Jeju Tangerine)</strong>: Sangat dilarang bersinggungan di kulit bersamaan dengan <strong>Retinol (Peach Retinol)</strong>.</li>
                  <li>Siklus adaptasi retinol dijadwalkan merata maksimal 3 kali seminggu demi menguatkan skin barrier.</li>
                </ul>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={generateSkincareRoutine}
                  disabled={loadingSchedule}
                  className="flex-1 inline-flex justify-center items-center space-x-2 rounded-2xl bg-rose-500 text-white font-extrabold text-sm px-5 py-4 hover:bg-rose-600 disabled:bg-rose-300 transition-all shadow-xs"
                >
                  {loadingSchedule ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      <span>Menghitung Rutinitas...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      <span>Rancang Rutinitas 14 Hari</span>
                    </>
                  )}
                </button>
              </div>

              {routineSchedule && (
                <div className="space-y-4" id="routine-calendar-container">
                  <div className="bg-neutral-800 text-neutral-100 p-4 rounded-2xl">
                    <p className="text-xs font-mono text-rose-300 font-bold uppercase tracking-wider">Kesimpulan Diagnosa AI:</p>
                    <p className="text-xs mt-1 text-neutral-300 leading-relaxed">{routineSchedule.summary}</p>
                  </div>

                  <div className="bg-rose-50/70 border border-rose-100 p-4 rounded-2xl space-y-2 text-left">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-black text-rose-950 uppercase tracking-wide">🏆 Progres Tantangan 14 Hari:</h4>
                      <span className="font-mono text-xs font-black text-rose-600 bg-white border border-rose-200 px-2 py-0.5 rounded-lg">
                        {completedRoutineDays.length} / 14 Hari Selesai
                      </span>
                    </div>

                    <div className="w-full bg-neutral-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-rose-400 to-rose-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${(completedRoutineDays.length / 14) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="max-h-96 overflow-y-auto space-y-3 pr-1">
                    {routineSchedule.schedule?.map((item) => {
                      const isDone = completedRoutineDays.includes(item.day);
                      return (
                        <div 
                          key={item.day}
                          className={`rounded-2xl p-4 border transition-all ${
                            isDone 
                              ? 'bg-emerald-50/45 border-emerald-200' 
                              : 'bg-neutral-50 border-rose-150'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`rounded-lg px-2.5 py-1 text-xs font-black ${
                              isDone ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                            }`}>
                              Hari ke-{item.day} {isDone && '✓'}
                            </span>
                            
                            <button
                              type="button"
                              onClick={() => {
                                if (isDone) {
                                  setCompletedRoutineDays(prev => prev.filter(d => d !== item.day));
                                } else {
                                  setCompletedRoutineDays(prev => [...prev, item.day]);
                                  triggerToast(`Sertifikasi Hari ke-${item.day} dicatatkan!`, 'success');
                                }
                              }}
                              className="px-3 py-1 bg-white border border-neutral-200 text-[10px] rounded hover:bg-neutral-50"
                            >
                              {isDone ? 'Batal Selesai' : 'Tandai Selesai'}
                            </button>
                          </div>

                          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-amber-600 uppercase tracking-wider font-mono">🌅 PAGI</p>
                              <ul className="text-xs text-stone-700 space-y-1 pl-2 border-l-2 border-amber-200">
                                {item.morning.map((step, idx) => (
                                  <li key={idx}>- {step}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-indigo-700 uppercase tracking-wider font-mono">🌌 MALAM</p>
                              <ul className="text-xs text-stone-700 space-y-1 pl-2 border-l-2 border-indigo-200">
                                {item.evening.map((step, idx) => (
                                  <li key={idx}>- {step}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="mt-3 bg-white p-2.5 rounded-lg border border-neutral-100 text-[11px] text-stone-600">
                            <strong>Tips Ahli:</strong> {item.note}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-12 bg-white rounded-3xl border border-rose-100/70 p-6 shadow-xs text-left space-y-6">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                  <Sparkles className="h-5 w-5 text-rose-500 mr-2" />
                  Rekomendasi Makeup Pasangan Rona Kulit
                </h3>
                <p className="text-xs text-gray-500">
                  Kombinasi formulasi lip cushion, velvet balm, rona coverage, dan finish yang seimbang rona wajah Anda.
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={generateMakeupRecommendations}
                  disabled={loadingMakeup}
                  className="inline-flex items-center justify-center space-x-2 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs px-5 py-3 transition-all cursor-pointer"
                >
                  {loadingMakeup ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin text-rose-300" />
                      <span>Menganalisis Rona...</span>
                    </>
                  ) : (
                    <>
                      <Compass className="h-4 w-4 text-rose-400" />
                      <span>Hitung Warna Makeup</span>
                    </>
                  )}
                </button>
              </div>

              {makeupRecs && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-rose-50/20 p-5 rounded-3xl border border-rose-100">
                  <div className="md:col-span-7 space-y-4">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-500">
                      LANGKAH URUTAN MAKEUP GLAD2GLOW:
                    </h4>
                    <div className="space-y-3">
                      {makeupRecs.steps?.map((step: any, idx: number) => (
                        <div key={idx} className="bg-white p-4 rounded-xl border border-rose-100/40 flex items-start space-x-3">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold">
                            {idx + 1}
                          </span>
                          <div>
                            <p className="text-xs font-extrabold text-gray-900">{step.phase}</p>
                            <p className="text-xs text-gray-600 mt-1">{step.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-4 text-left">
                    <div className="bg-white p-5 rounded-2xl border border-rose-100/50 space-y-3">
                      <h5 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-600 flex items-center">
                        <BookOpen className="h-4 w-4 mr-1.5 text-amber-500" />
                        Petunjuk Tambahan Ahli:
                      </h5>
                      <ul className="text-xs text-stone-700 space-y-2 font-medium">
                        {makeupRecs.tips?.map((tip: string, i: number) => (
                          <li key={i} className="flex items-start">
                            <Check className="h-4 w-4 text-emerald-500 mr-1 shrink-0" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-orange-50 p-4 border border-orange-100 rounded-2xl">
                      <p className="text-xs font-black text-orange-900">Belanja Hemat di Official Store</p>
                      <button
                        onClick={() => {
                          setTab('catalog');
                          setCategoryFilter('makeup');
                        }}
                        className="mt-2.5 w-full py-2 bg-orange-500 text-white text-xs font-bold rounded-lg hover:bg-orange-600"
                      >
                        Lihat Lip Balm &amp; Cushion
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {currentTab === 'about' && (
          <div className="max-w-4xl mx-auto space-y-8 text-left animate-fadeIn" id="section-about-tab">
            <div className="text-center space-y-2">
              <span className="inline-block rounded-full bg-rose-100 text-rose-700 text-[10px] font-mono font-bold px-3 py-1 uppercase tracking-wider">
                Laravel Full-Stack Framework Integration
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900">
                Wadah Terintegrasi Front-end &amp; Back-end 🌸
              </h2>
              <p className="text-xs text-stone-500 max-w-lg mx-auto leading-relaxed">
                Ini adalah portal purwarupa lengkap Glad2Glow. Anda dapat langsung mengunduh arsip paket siap pakai yang mengintegrasikan React TS dengan database SQLite / MySQL Laravel 11.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-rose-100/50 space-y-4">
                <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide flex items-center">
                  <FileCode className="h-5 w-5 text-rose-500 mr-2" />
                  Materi File &amp; Perbedaan Struktur
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Semua routing diletakkan di rute file yang aman:
                </p>
                <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 space-y-2 font-mono text-[10px] text-zinc-650">
                  <p>📂 <strong>app/Http/Controllers/</strong> <span className="text-emerald-600">- BeautyAdvisorController.php</span> (Integrasi Gemini AI &amp; SQLite)</p>
                  <p>📂 <strong>routes/</strong> <span className="text-emerald-600">- api.php</span> (Katalog rute JSON &amp; Autentikasi Fallback)</p>
                  <p>📂 <strong>routes/</strong> <span className="text-emerald-600">- web.php</span> (Serves React mounting fallback)</p>
                  <p>📂 <strong>resources/views/</strong> <span className="text-emerald-600">- app.blade.php</span> (Template HTML Blade loader)</p>
                  <p>📂 <strong>resources/js/</strong> <span className="text-emerald-600">- App.tsx</span> (Client UI Interaktif Sensus)</p>
                </div>
              </div>

              <div className="bg-rose-50/20 p-6 rounded-3xl border border-rose-100 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="text-sm font-black text-rose-950 uppercase tracking-widest flex items-center">
                    <Download className="h-5 w-5 text-rose-500 mr-2 shrink-0" />
                    Unduh ZIP Kode Laravel Lengkap
                  </h3>
                  <p className="text-xs text-rose-800 leading-relaxed font-semibold">
                    Klik tombol di bawah ini untuk mengunduh seluruh berkas backend MVC Laravel 11 yang telah dikonfigurasi, didesain modern, interaktif, dan terhubung dengan model seeder SQLite orisinil.
                  </p>
                </div>

                <div className="mt-6">
                  <button 
                    onClick={handleDownloadLaravelZip}
                    disabled={isDownloadingLaravel}
                    className="w-full inline-flex justify-center items-center space-x-2 rounded-2xl bg-rose-500 hover:bg-rose-650 text-white font-extrabold text-xs py-4 transition-all shadow-sm disabled:bg-rose-350 cursor-pointer"
                  >
                    {isDownloadingLaravel ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Mengompres berkas...</span>
                      </>
                    ) : (
                      <>
                        <Download className="h-4.5 w-4.5" />
                        <span>Unduh Laravel 11 MVP .ZIP</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentTab === 'contact' && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-rose-150 p-8 text-left space-y-6 animate-fadeIn" id="section-contact-tab">
            <div className="space-y-2 text-center">
              <h2 className="text-3xl font-extrabold text-neutral-900">Hubungi Glad2Glow Advisor</h2>
              <p className="text-xs text-neutral-500">Kami siap menjawab pertanyaan Anda seputar orisinilitas produk.</p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3.5 bg-rose-50/30 p-4 rounded-xl border border-rose-100/50">
                <MapPin className="h-5 w-5 text-rose-500 shrink-0" />
                <div>
                  <p className="text-[10px] font-mono font-bold text-rose-400 uppercase">📍 KANTOR PUSAT:</p>
                  <p className="text-xs font-semibold text-stone-800">Menara Sudirman Kav. 21, Jakarta Selatan, DKI Jakarta</p>
                </div>
              </div>

              <div className="flex items-center space-x-3.5 bg-rose-50/30 p-4 rounded-xl border border-rose-100/50">
                <Mail className="h-5 w-5 text-rose-500 shrink-0" />
                <div>
                  <p className="text-[10px] font-mono font-bold text-rose-400 uppercase">✉ LAYANAN PELANGGAN:</p>
                  <p className="text-xs font-semibold text-stone-800">support@glad2glow.co.id</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentTab === 'profile' && currentUser && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-rose-150 p-8 text-left space-y-6 animate-fadeIn" id="section-profile-tab">
            <div className="border-b border-rose-50 pb-5">
              <span className="text-[9px] font-mono font-bold text-rose-500 uppercase tracking-wider block">PROFIL PENGGUNA TERSTRUKTUR:</span>
              <h2 className="text-2xl font-extrabold text-gray-900 mt-1">{currentUser.fullName}</h2>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-stone-50 p-3.5 rounded-xl">
                <p className="text-stone-400">Email Utama</p>
                <p className="font-bold text-stone-800">{currentUser.email}</p>
              </div>
              <div className="bg-stone-50 p-3.5 rounded-xl">
                <p className="text-stone-400">Jenis Kelamin</p>
                <p className="font-bold text-stone-850">{currentUser.gender}</p>
              </div>
              <div className="bg-stone-50 p-3.5 rounded-xl">
                <p className="text-stone-400">Tipe Kulit Terdiagnosa</p>
                <p className="font-bold text-rose-600 uppercase">{currentUser.skinType || 'Belum Di-Scan'}</p>
              </div>
              <div className="bg-stone-50 p-3.5 rounded-xl">
                <p className="text-stone-400">Rona Kecerahan Kulit</p>
                <p className="font-bold text-rose-600 uppercase">{currentUser.skinTone || 'Belum Di-Scan'}</p>
              </div>
            </div>

            {currentUser.address && (
              <div className="bg-stone-50 p-4 rounded-xl text-xs text-left">
                <p className="text-stone-400">Alamat Pengiriman Utama</p>
                <p className="font-bold text-stone-800 mt-1">{currentUser.address}</p>
              </div>
            )}
          </div>
        )}

        {currentTab === 'admin' && currentAdmin && (
          <div className="max-w-5xl mx-auto space-y-8 text-left animate-fadeIn" id="section-admin-panel">
            <div className="border-b border-rose-50 pb-5">
              <span className="text-xs font-mono font-bold text-rose-600 bg-rose-50 border border-rose-100 px-3 py-1 rounded-sm uppercase tracking-wider">
                Super Administrator Panel (Laravel Sync)
              </span>
              <h2 className="text-3xl font-black text-gray-900 mt-3">Dasbor Manajerial Katalog</h2>
              <p className="text-xs text-gray-500 mt-1">
                Gunakan formulir di bawah ini untuk mengisi dan me-manage data orisinil langsung pada tabel server SQLite.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-12 space-y-6">
                <form onSubmit={handleCreateProduct} className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 text-xs shadow-xs">
                  <h3 className="text-sm font-extrabold text-stone-900 uppercase">
                    Daftarkan Produk Baru ke Katalog
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-600">Nama Lengkap Produk Glad2Glow *</label>
                      <input 
                        type="text" 
                        placeholder="Glad2Glow Blueberry 5% Ceramide Moisturizer Extra" 
                        value={newProductName}
                        onChange={(e) => setNewProductName(e.target.value)}
                        required
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                      <div>
                        <label className="block font-bold text-stone-600">Kategori Utama</label>
                        <select
                          value={newProductCategory}
                          onChange={(e: any) => setNewProductCategory(e.target.value)}
                          className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                        >
                          <option value="skincare">Skincare</option>
                          <option value="makeup">Makeup</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-stone-600">Tag Utama / Jenis</label>
                        <select
                          value={newProductTag}
                          onChange={(e) => setNewProductTag(e.target.value)}
                          className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                        >
                          <option value="Moisturizer">Moisturizer</option>
                          <option value="Serum">Serum</option>
                          <option value="Sunscreen">Sunscreen</option>
                          <option value="Cushion">Cushion</option>
                          <option value="Lip Balm">Lip Balm</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-600">Harga Jual MVP (Rp) *</label>
                      <input 
                        type="number" 
                        value={newProductPrice}
                        onChange={(e) => setNewProductPrice(Number(e.target.value))}
                        required
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-600">Harga Coret / Asli (Rp, Opsional)</label>
                      <input 
                        type="number" 
                        value={newProductOriginalPrice}
                        onChange={(e) => setNewProductOriginalPrice(Number(e.target.value))}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-600">Deskripsi Singkat Keunggulan *</label>
                      <textarea 
                        rows={2}
                        placeholder="Sebab produk ini dicintai oleh para pemula skincare..."
                        value={newProductDesc}
                        onChange={(e) => setNewProductDesc(e.target.value)}
                        required
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-3"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-600">Bahan Aktif Utama (pisahkan dengan koma)</label>
                      <input 
                        type="text" 
                        placeholder="Niacinamide, Blueberry, Ceramide"
                        value={newProductIngredients}
                        onChange={(e) => setNewProductIngredients(e.target.value)}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-600">Daftar Manfaat Utama (pisahkan dengan koma)</label>
                      <input 
                        type="text" 
                        placeholder="Melembabkan, Mengembalikan elastisitas"
                        value={newProductBenefits}
                        onChange={(e) => setNewProductBenefits(e.target.value)}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-600">Tautan Gambar Produk URL</label>
                      <input 
                        type="text" 
                        placeholder="https://images.unsplash.com/..."
                        value={newProductImage}
                        onChange={(e) => setNewProductImage(e.target.value)}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-600">Tautan Pembelian Shopee</label>
                      <input 
                        type="text" 
                        placeholder="https://shopee.co.id/glad2glow-blueberry" 
                        value={newProductShopee}
                        onChange={(e) => setNewProductShopee(e.target.value)}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-sm py-3.5 rounded-2xl transition-all cursor-pointer"
                  >
                    Simpan Produk Baru ke Database Laravel
                  </button>
                </form>

                <form onSubmit={handleCreateBanner} className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 text-xs shadow-xs">
                  <h3 className="text-sm font-extrabold text-stone-900 uppercase">
                    Tambahkan Pamflet Promo Baru
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-stone-600">Nama Promo *</label>
                      <input 
                        type="text" 
                        placeholder="Diskon Akhir Tahun" 
                        value={newBannerTitle}
                        onChange={(e) => setNewBannerTitle(e.target.value)}
                        required
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600">Tekstur Diskon / Tagline *</label>
                      <input 
                        type="text" 
                        placeholder="Hemat Hingga 50%" 
                        value={newBannerDiscount}
                        onChange={(e) => setNewBannerDiscount(e.target.value)}
                        required
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-600">Keterangan Singkat / Deskripsi *</label>
                      <input 
                        type="text" 
                        placeholder="Beli pelembab Glad2glow dapet bonus pelembab gratis..." 
                        value={newBannerDesc}
                        onChange={(e) => setNewBannerDesc(e.target.value)}
                        required
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600">Gambar URL Pamflet</label>
                      <input 
                        type="text" 
                        placeholder="https://images.unsplash.com/..." 
                        value={newBannerImage}
                        onChange={(e) => setNewBannerImage(e.target.value)}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600">Tautan Pengalihan (Link Shopee)</label>
                      <input 
                        type="text" 
                        placeholder="https://shopee.co.id/..." 
                        value={newBannerLink}
                        onChange={(e) => setNewBannerLink(e.target.value)}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold py-3 rounded-2xl transition-all cursor-pointer"
                  >
                    Publikasikan Pamflet Diskon Baru
                  </button>
                </form>

                <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-3 shadow-xs">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-500">
                    DATA PENGGUNA TERDAFTAR (SINKRON LARAVEL):
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-neutral-50 uppercase text-stone-400 font-bold">
                        <tr>
                          <th className="p-3">Nama</th>
                          <th className="p-3">Email</th>
                          <th className="p-3">Umur</th>
                          <th className="p-3">Tipe Kulit</th>
                          <th className="p-3">Nada Kulit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {registeredUsers.map((user, idx) => (
                          <tr key={idx} className="hover:bg-neutral-50/50">
                            <td className="p-3 font-semibold text-stone-900">{user.fullName}</td>
                            <td className="p-3 font-mono text-zinc-500">{user.email}</td>
                            <td className="p-3">{user.age} Th</td>
                            <td className="p-3 text-rose-600 font-bold uppercase">{user.skinType || '-'}</td>
                            <td className="p-3 text-rose-600 font-bold uppercase">{user.skinTone || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end" id="circular-chatbot-dock">
        {chatOpen && (
          <div 
            className="mb-4 w-80 sm:w-96 rounded-3xl bg-white border border-rose-100 shadow-2xl shadow-rose-200/80 overflow-hidden flex flex-col h-[500px]"
            id="floating-chatbot-panel"
          >
            <div className="bg-rose-400 p-4 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2 text-left">
                <div className="h-9.5 w-9.5 rounded-xl bg-white text-rose-500 flex items-center justify-center font-bold">
                  ✨
                </div>
                <div>
                  <h4 className="text-xs font-black tracking-tight flex items-center">
                    Glad2Glow Beauty AI
                    <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse"></span>
                  </h4>
                  <p className="text-[10px] text-rose-50 font-mono tracking-widest uppercase">Asisten AI</p>
                </div>
              </div>
              <button 
                onClick={() => setChatOpen(false)}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-stone-50 border-b border-rose-50 px-4 py-2 text-left text-[10px] text-stone-500">
              Konsultasi jerawat, rona kulit, dan kandungan ceramide Glad2Glow.
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50/50">
              {chatMessages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[9px] font-mono text-zinc-450 mb-0.5">{msg.timestamp}</span>
                  <div 
                    className={`rounded-2xl px-3.5 py-2.5 text-xs max-w-[85%] text-left leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-rose-500 text-white rounded-tr-none' 
                        : 'bg-white text-stone-800 border border-rose-100 shadow-xs rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex flex-col items-start">
                  <span className="text-[9px] font-mono text-zinc-400 mb-0.5">Sekarang</span>
                  <div className="bg-white text-stone-400 border border-rose-50 rounded-2xl rounded-tl-none px-4 py-3 flex items-center space-x-2 text-xs">
                    <RefreshCw className="h-3 w-3 animate-spin text-rose-300" />
                    <span>Menghitung saran medis...</span>
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            <div className="px-4 py-2 bg-white border-t border-rose-50 flex gap-1.5 overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => {
                  handleSendMessage(undefined, 'Bagaimana cara menyembuhkan skin barrier dengan Ceramide Glad2Glow?');
                }}
                className="p-1 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold shrink-0 transition-all cursor-pointer hover:scale-[1.02] active:scale-95"
              >
                Ceramide Barrier? ✨
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSendMessage(undefined, 'Berapa umur aman untuk mulai memakai Peach Retinol?');
                }}
                className="p-1 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold shrink-0 transition-all cursor-pointer hover:scale-[1.02] active:scale-95"
              >
                Aturan Retinol? 🍑
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSendMessage(undefined, 'Rekomendasi moisturizer untuk kulit berjerawat / bruntusan parah?');
                }}
                className="p-1 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold shrink-0 transition-all cursor-pointer hover:scale-[1.02] active:scale-95"
              >
                Solusi Jerawat? 🍀
              </button>
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-rose-50 bg-white flex items-center space-x-2">
              <input
                type="text"
                placeholder="Tulis pertanyaan konsultasi..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 text-xs rounded-xl border border-neutral-200 px-3 py-2.5 bg-neutral-50/50 focus:outline-hidden focus:border-rose-400 text-stone-800"
              />
              <button
                type="submit"
                className="h-9 w-9 bg-rose-400 hover:bg-rose-500 text-white rounded-xl flex items-center justify-center shrink-0 transition-all shadow-xs"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        <button
          onClick={() => setChatOpen(!chatOpen)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-xl shadow-rose-300 transition-transform active:scale-90"
          id="trigger-chatbot-circular-floating-button"
        >
          {chatOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <MessageSquare className="h-6 w-6 stroke-[2.25]" />
          )}
        </button>
      </div>

      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white border border-rose-100 overflow-hidden shadow-2xl relative text-left">
            
            <div className="bg-rose-400 p-6 text-white text-center relative">
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-full bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="text-xl font-extrabold flex items-center justify-center text-white">
                <Sparkles className="h-5 w-5 mr-1.5" />
                Masuk Member / Admin
              </h3>
              <p className="text-xs text-rose-50 mt-1">
                Akses parameter data tipe kulit secara terintegrasi.
              </p>

              <div className="mt-4 flex rounded-xl bg-white/20 p-1 text-xs font-bold text-white">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 rounded-lg py-1.5 text-center transition-all cursor-pointer ${
                    authMode === 'login' ? 'bg-white text-rose-600' : 'text-white font-medium'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`flex-1 rounded-lg py-1.5 text-center transition-all cursor-pointer ${
                    authMode === 'register' ? 'bg-white text-rose-600' : 'text-white font-medium'
                  }`}
                >
                  Sign Up Baru
                </button>
              </div>
            </div>

            <div className="p-6">
              {authMode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="text-xs text-stone-500 bg-rose-50 p-3 rounded-xl border border-rose-100 leading-relaxed">
                    💡 <strong>Email Demo:</strong> Gunakan email <strong>admin@gmail.com</strong> untuk Admin Panel, dan <strong>user@gmail.com</strong> untuk profil user.
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700">Surel Utama (Email) *</label>
                    <input
                      type="email"
                      placeholder="Masukkan email Anda..."
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs text-stone-800"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    Masuk Akun
                  </button>
                </form>
              )}

              {authMode === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-stone-700">Nama Lengkap *</label>
                      <input
                        type="text"
                        placeholder="Masukkan nama lengkap..."
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        required
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700">Email Utama *</label>
                      <input
                        type="email"
                        placeholder="Masukkan email..."
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        required
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-stone-700">Gender *</label>
                        <select
                          value={regGender}
                          onChange={(e: any) => setRegGender(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-2"
                        >
                          <option value="Perempuan">Perempuan</option>
                          <option value="Laki-laki">Laki-laki</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-stone-700">Umur *</label>
                        <input
                          type="number"
                          value={regAge}
                          onChange={(e) => setRegAge(Number(e.target.value))}
                          required
                          className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-2"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-stone-700">Tipe Kulit</label>
                        <select
                          value={regSkinType}
                          onChange={(e) => setRegSkinType(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-gray-200 px-2 py-2"
                        >
                          <option value="">Belum Tahu / Scan AI</option>
                          <option value="normal">Normal</option>
                          <option value="oily">Oily</option>
                          <option value="dry">Dry</option>
                          <option value="sensitive">Sensitive</option>
                          <option value="combination">Combination</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-stone-700">Nada Kulit</label>
                        <select
                          value={regSkinTone}
                          onChange={(e) => setRegSkinTone(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-gray-200 px-2 py-2"
                        >
                          <option value="">Belum Tahu / Scan AI</option>
                          <option value="fair">Fair Skin</option>
                          <option value="light">Light Skin</option>
                          <option value="medium">Medium Skin</option>
                          <option value="olive">Olive Skin</option>
                          <option value="dark">Dark Skin</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700">Alamat Lengkap</label>
                      <input
                        type="text"
                        placeholder="Alamat lengkap penerima..."
                        value={regAddress}
                        onChange={(e) => setRegAddress(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    Datar Akun Baru
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="mt-20 border-t border-rose-100 bg-white py-10 text-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <div className="h-7 w-7 rounded-lg bg-rose-400 text-white flex items-center justify-center text-sm font-bold">
              ✨
            </div>
            <span className="font-extrabold text-base text-gray-900">Glad2Glow AI Cosmetics</span>
          </div>
          <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
            Aplikasi pembantu perawatan kulit orisinil Glad2Glow ditenagai kecerdasan buatan Gemini AI. Seluruh transaksi dialihkan dengan aman ke Shopee Official Store.
          </p>
          <div className="text-[10px] text-gray-350 font-mono tracking-wider">
            &copy; 2026 Glad2Glow Indonesia • Full-Stack Laravel 11. All Rights Reserved.
          </div>
        </div>
      </footer>

      <canvas ref={canvasRef} className="hidden" />

    </div>
  );
}
