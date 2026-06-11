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
  ScanFace, 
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
import DashboardUser from "./pages/DashboardUser";
import banner1 from './assets/foto headbar 1.png';
import banner2 from './assets/foto headbar 2.png';
import { registerUser } from "./services/auth";


export default function App() {
  // Navigation & Authentication State
  const [currentTab, setTab] = useState<string>('catalog');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState<{ id: string; fullName: string; email: string; role: string } | null>(null);
  
  const heroBanners = [banner1, banner2];
  const [heroIndex, setHeroIndex] = useState(0);

  // Modals
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showScanLoginModal, setShowScanLoginModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Register Form States
  const [regEmail, setRegEmail] = useState<string>('');
  const [regName, setRegName] = useState<string>('');
  const [regGender, setRegGender] = useState<'Laki-laki' | 'Perempuan'>('Perempuan');
  const [regAge, setRegAge] = useState<number>(20);
  const [regSkinType, setRegSkinType] = useState<string>('');
  const [regSkinTone, setRegSkinTone] = useState<string>('');
  const [regAddress, setRegAddress] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');

  // Login Email State
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');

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
  const [aiRecMode, setAiRecMode] = useState<'spots' | 'webcam' | 'sandbox'>('webcam');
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
        desc: 'Wajah kekurangan sebum dan pasokan air. Kulit nampak layu, kusam, kencang ditarik setelah mandi, serta rentan kerutan dini.',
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

  // Load Catalog items, Promo flags on Mount
  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/products')
  .then(r => r.json())
  .then(res => {
    if (res.success) {
  console.log("PRODUCTS:", res.data);
  setProducts(res.data);
}
  })
  .catch(e => console.error('Error fetching products', e));

    fetch('http://127.0.0.1:8000/api/promos')
  .then(r => r.json())
  .then(res => {
    if (res.success) setBanners(res.data);
  })
  .catch(e => console.error('Error fetching banners', e));

    // Restore cached session if any in localstorage for UX smoothness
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

  // Hero Banner Landing Page
useEffect(() => {

  const interval = setInterval(() => {

    setHeroIndex(prev =>
      prev === heroBanners.length - 1
        ? 0
        : prev + 1
    );

  }, 4000);

  return () => clearInterval(interval);

}, []);

  // Handle Login Event
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      triggerToast('Alamat email harus diisi!', 'error');
      return;
    }

    try {

  const response = await fetch('http://127.0.0.1:8000/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      email: loginEmail,
      password: loginPassword
    })
  });

 

  const data = await response.json();

 

  if (data.success) {

    localStorage.setItem('token', data.token);

   localStorage.setItem(
  'g2g_user',
  JSON.stringify(data.user)
);

    triggerToast('Login berhasil!', 'success');

setCurrentUser(data.user);

setIsLoggedIn(true);

setShowAuthModal(false);
  } else {

    triggerToast(
      data.message || 'Login gagal',
      'error'
    );

  }

} catch (err) {

  triggerToast(
    'Gagal memproses login.',
    'error'
  );

}
  };

  // Handle Register Event
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail || !regName || !regAge || !regPassword) {
      triggerToast('Harap lengkapi semua field bertanda bintang (*)!', 'error');
      return;
    }

    try {

  const data = await registerUser({
    name: regName,
    email: regEmail,
    password: regPassword,
    gender: regGender,
    age: regAge,
    skintype: regSkinType,
    skintone: regSkinTone,
    address: regAddress
  });


  if (data.success) {

    triggerToast(
      data.message || "Akun berhasil dibuat!",
      "success"
    );

    setAuthMode("login");
    setLoginEmail(regEmail);

    setRegEmail("");
    setRegName("");
    setRegPassword("");
    setRegAddress("");

  } else {

    triggerToast(
      data.message || "Registrasi gagal",
      "error"
    );

  }

} catch (err: any) {

  console.error("REGISTER ERROR:", err);


  triggerToast(
    "Gagal memproses registrasi.",
    "error"
  );

}
  };

  // Log out action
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

  // Toggle Owned Product Checkboxes
  const handleToggleOwnedProduct = (productId: string) => {
    let updated;
    if (ownedProducts.includes(productId)) {
      updated = ownedProducts.filter(id => id !== productId);
    } else {
      updated = [...ownedProducts, productId];
    }
    setOwnedProducts(updated);

    // Save back to server profiles if logged in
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

  // Turn on/off real user camera for scanning skin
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

  // Image capturing and AI Analysis scanning flow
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

    // Stop real camera tracks
    stopCamera();

    // Call the server API endpoint with optional captured base64 and selections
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
        
        // Also apply these skin characteristics to our ongoing recommendation parameters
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

        // Save back to user profile if logged in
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

        triggerToast('Pemindaian AI Berhasil! Nilai skin tone & skin type Anda telah diperbarui.', 'success');
      } else {
        triggerToast('Gagal memproses gambar melalui kecerdasan buatan.', 'error');
      }
    } catch (e) {
      triggerToast('Gagal menganalisis tipe & warna kulit.', 'error');
    } finally {
      setScanningEffect(false);
    }
  };

  // Generate 14-days customized Skincare sequence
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
      console.log('REGISTER RESPONSE:', data);
      
      if (data.success && data.data) {
        setRoutineSchedule(data.data);
        triggerToast('Jadwal rutinitas skincare 14-Hari berhasil disusun aman!', 'success');
        
        // Save to User Profile if logged in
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

  // Generate customized smart Makeup guide steps
  const generateMakeupRecommendations = async () => {
    if (ownedProducts.length === 0) {
      triggerToast('Tandai produk lip/cushion makeup yang Anda punya di menu Katalog untuk memperkuat resep rincian.', 'info');
    }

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

  // Handle conversational bot interaction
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
    
    // Clear regular input only if we used the keyboard submit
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

  // Create Product Submit (Admin Panel)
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
        
        // Reset form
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

  // Create Promo Pamphlet Submit (Admin Panel)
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

  // Add Admin User Profile Submit (Admin Panel)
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

  // Pre-fill search inputs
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
      
      {/* Toast Alert Prompt Banner */}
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

      {/* Navigation Header bar */}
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

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        
        {/* TAB 1: PRODUCT CATALOG & OFFERS */}
       {/* DASHBOARD USER */}
{currentTab === 'dashboard' && (

<div className="max-w-7xl mx-auto px-6 py-10">

  <h1 className="text-3xl font-extrabold mb-8">
    Dashboard User
  </h1>

  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

    <button
      onClick={() => setTab('profile')}
      className="bg-white rounded-3xl shadow p-6"
    >
      👤 Profil Saya
    </button>

    <button
      onClick={() => setTab('ai_recs')}
      className="bg-white rounded-3xl shadow p-6"
    >
      📷 AI Scan Kulit
    </button>

    <button
      onClick={() => setTab('catalog')}
      className="bg-white rounded-3xl shadow p-6"
    >
      🛍️ Produk
    </button>

    <button
      onClick={handleLogout}
      className="bg-red-500 text-white rounded-3xl shadow p-6"
    >
      🚪 Logout
    </button>

  </div>

</div>

)}

{/* TAB 1: PRODUCT CATALOG & OFFERS */}
        {currentTab === 'catalog' && (
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-8" 
            id="section-catalog-tab"
          >
            
            {/* HERO BANNER AUTO SLIDE */}

<div className="overflow-hidden rounded-3xl shadow-xl">

  <div
    className="flex transition-transform duration-1000 ease-in-out"
    style={{
      width: `${heroBanners.length * 100}%`,
      transform: `translateX(-${heroIndex * (100 / heroBanners.length)}%)`
    }}
  >

    {heroBanners.map((banner, index) => (

      <div
        key={index}
        className="w-full flex-shrink-0"
        style={{
          width: `${100 / heroBanners.length}%`
        }}
      >

        <img
          src={banner}
          alt={`Banner ${index + 1}`}
          className="w-full h-[350px] object-cover"
        />

      </div>

    ))}

  </div>

</div>

{/* AI BEAUTY EXPERIENCE */}

<section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-rose-50 via-pink-50 to-white p-10">

  <div className="absolute top-0 right-0 w-72 h-72 bg-rose-200/20 rounded-full blur-3xl"></div>

  <div className="text-center mb-12">

    <span className="text-rose-500 font-semibold tracking-[0.3em] uppercase text-xs">
      AI Beauty Experience
    </span>

    <h2 className="text-4xl md:text-5xl font-black mt-4 text-gray-900">
      Kenali Kulitmu Lebih Dalam dengan Teknologi AI
    </h2>

    <p className="mt-4 text-gray-500 max-w-2xl mx-auto">
      Analisis kulit berbasis Artificial Intelligence untuk membantu menemukan produk dan perawatan yang paling sesuai dengan kebutuhanmu.
    </p>

  </div>

  <div className="grid md:grid-cols-3 gap-8">

    <div className="group">

      <div className="bg-white/80 backdrop-blur rounded-[28px] p-8 shadow-sm hover:shadow-xl transition-all duration-300">

       <Camera className="h-12 w-12 text-rose-500 mb-5" />

<h3 className="font-bold text-xl">
  Facial Analysis
</h3>

<p className="text-gray-500 mt-3">
  Analisis kondisi wajah secara cepat menggunakan teknologi AI.
</p>

      </div>

    </div>

    <div className="group">

      <div className="bg-white/80 backdrop-blur rounded-[28px] p-8 shadow-sm hover:shadow-xl transition-all duration-300">

        <ScanFace className="h-12 w-12 text-rose-500 mb-5" />

<h3 className="font-bold text-xl">
  Skin Intelligence
</h3>

<p className="text-gray-500 mt-3">
  Identifikasi jenis kulit, warna kulit, dan permasalahan kulit secara otomatis.
</p>

      </div>

    </div>

    <div className="group">

      <div className="bg-white/80 backdrop-blur rounded-[28px] p-8 shadow-sm hover:shadow-xl transition-all duration-300">

       <Sparkles className="h-12 w-12 text-rose-500 mb-5" />

<h3 className="font-bold text-xl">
  Smart Recommendation
</h3>

<p className="text-gray-500 mt-3">
  Rekomendasi produk skincare yang dipersonalisasi berdasarkan hasil analisis.
</p>

      </div>

    </div>

  </div>

</section>

<section className="mb-10">

  <div className="text-center mb-8">

    <span className="text-rose-500 font-semibold uppercase tracking-[0.3em] text-xs">
      Recommended Products
    </span>

    <h2 className="text-4xl font-black mt-3">
      Produk Pilihan Glad2Glow
    </h2>

    <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
      Dipilih untuk membantu merawat kulit sesuai kebutuhanmu.
    </p>

  </div>

</section>

            {/* Promo Pamflet Landscape Ribbon Carousel */}
            {banners.length > 0 && (
              <div 
                className="relative overflow-hidden rounded-3xl bg-radial from-rose-400 to-rose-600 text-white shadow-xl shadow-rose-100/60"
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
                    <p className="text-sm text-rose-50/90 leading-relaxed">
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

                {/* Left/Right switches */}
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

                {/* Soft grid background */}
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none"></div>
              </div>
            )}

            {/* Catalog Filter Controls Container */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between bg-white rounded-2xl border border-rose-50 p-6 shadow-xs" id="catalog-controls">
              
              {/* Left Column: Search Input */}
              <div className="relative flex-1 max-w-lg">
                <input
                  type="text"
                  placeholder="Cari Blueberry Moisturizer, Vitamin C, Serum jerawat..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 pl-11 text-sm text-gray-800 placeholder-gray-400 focus:border-rose-300 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-rose-200/50 transition-all"
                />
                <Sparkles className="absolute left-3.5 top-3.5 h-4 w-4 text-rose-400 stroke-[2.5]" />
              </div>

              {/* Categorization tabs */}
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

              {/* Specific Subcategory Tag filter dropdown */}
              <div className="flex items-center space-x-2 min-w-[150px]">
                <Filter className="h-4 w-4 text-gray-400 shrink-0" />
                <select
                  value={tagFilter}
                  onChange={(e) => setTagFilter(e.target.value)}
                  className="w-full text-xs font-semibold text-gray-600 bg-stone-100 rounded-xl px-3 py-2 border-0 outline-hidden focus:ring-2 focus:ring-rose-300"
                >
                  <option value="all">Semua Jenis Utama</option>
                  <option value="Moisturizer">Moisturizer (Pelembab)</option>
                  <option value="Serum">Serum Wajah</option>
                  <option value="Sunscreen">Sunscreen (Tabir Surya)</option>
                  <option value="Cushion">Cushion (Makeup Base)</option>
                  <option value="Lip Balm">Lip Matte Balm</option>
                </select>
              </div>
            </div>

            {/* Dual Frame Header for Interactive Owned Product Selection */}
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

            {/* Catalog Grid */}
            {filteredProducts.length > 0 ? (
              <div 
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3"
                id="products-catalog-grid"
              >
                {filteredProducts.map((p) => {
                  const isOwned = ownedProducts.includes(p.id);
                  return (
                    <div key={p.id} className="relative group">
                      
                      {/* Checkbox button overlay at the top edge */}
                      <button
                        onClick={() => handleToggleOwnedProduct(p.id)}
                        className={`absolute top-14 right-4 z-25 flex items-center space-x-1 rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold shadow-sm transition-all scale-95 origin-right ${
                          isOwned 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-white/95 text-stone-700 border border-neutral-200'
                        }`}
                        title="Tandai produk ini jika Anda punya di rumah"
                      >
                        {isOwned ? (
                          <>
                            <CheckSquare className="h-3 w-3" />
                            <span>Milik Saya ✔</span>
                          </>
                        ) : (
                          <>
                            <Square className="h-3 w-3 text-stone-400" />
                            <span>Punya Ini?</span>
                          </>
                        )}
                      </button>

                      {/* Actual Custom Product Card */}
                      <ProductCard product={p} />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 shadow-xs">
                <HelpCircle className="mx-auto h-12 w-12 text-gray-300 stroke-[1.5]" />
                <h3 className="mt-4 text-base font-semibold text-gray-900">Produk Gladtoglow tidak ditemukan</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Coba ubah kata kunci atau ganti filter kategori pencarian Anda.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* DASHBOARD PREVIEW */}

<div className="max-w-5xl mx-auto">

  <div className="bg-white rounded-3xl p-6 text-gray-900 shadow-xl">

    <div className="flex justify-between items-center">

      <div>
        <h3 className="text-2xl font-black">
  {currentUser
    ? `Halo ${currentUser.fullName} 👋`
    : "Selamat Datang di Glad2Know ✨"}
</h3>

        {currentUser
  ? "Profil Kulit Terakhir"
  : "Mulai analisis kulit untuk mendapatkan rekomendasi personal"}
      </div>

      <span className="bg-rose-100 text-rose-600 px-4 py-2 rounded-full text-sm font-bold">
        Combination Skin
      </span>

    </div>

    <div className="grid md:grid-cols-3 gap-4 mt-6">

      <div className="bg-rose-50 rounded-2xl p-5">
        <p className="text-sm text-gray-500">
          AI Scan
        </p>

        <h4 className="font-black text-2xl mt-2">
          12x
        </h4>
      </div>

      <div className="bg-emerald-50 rounded-2xl p-5">
        <p className="text-sm text-gray-500">
          Produk Cocok
        </p>

        <h4 className="font-black text-2xl mt-2">
          8 Produk
        </h4>
      </div>

      <div className="bg-blue-50 rounded-2xl p-5">
        <p className="text-sm text-gray-500">
          Progress Kulit
        </p>

        <h4 className="font-black text-2xl mt-2">
          92%
        </h4>
      </div>

    </div>

  </div>

</div>

<section className="mt-20">

  <div className="grid md:grid-cols-2 gap-10 items-center">

    <div>

      <span className="text-rose-500 uppercase tracking-[0.3em] text-xs font-bold">
        ABOUT PLATFORM
      </span>

      <h2 className="text-5xl font-black mt-4 leading-tight">
        Glad2Know AI Beauty Advisor
      </h2>

      <p className="mt-6 text-gray-600 leading-relaxed">
        Glad2Know merupakan platform AI Beauty Advisor yang membantu
        pengguna mengenali kondisi kulit wajah melalui teknologi
        Artificial Intelligence.
      </p>

      <p className="mt-4 text-gray-600 leading-relaxed">
        Sistem mampu menganalisis tipe kulit, skin tone,
        serta memberikan rekomendasi produk skincare yang
        lebih personal berdasarkan hasil analisis wajah pengguna.
      </p>

    </div>

    <div className="grid grid-cols-2 gap-4">

      <div className="bg-white rounded-3xl p-6 shadow-sm">
        <h3 className="text-4xl font-black text-rose-500">
          AI
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Face Analysis Technology
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm">
        <h3 className="text-4xl font-black text-rose-500">
          24/7
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Smart Recommendation
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm">
        <h3 className="text-4xl font-black text-rose-500">
          Skin
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Type Detection
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm">
        <h3 className="text-4xl font-black text-rose-500">
          AI
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Personalized Product Match
        </p>
      </div>

    </div>

  </div>

</section>

<section className="mt-20 rounded-[40px] bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 p-14 text-center text-white">

  <h2 className="text-5xl font-black">
    Siap Mengetahui Kondisi Kulitmu?
  </h2>

  <p className="mt-5 text-white/90 max-w-2xl mx-auto">
    Gunakan teknologi AI untuk mendapatkan analisis kulit
    dan rekomendasi skincare yang lebih personal.
  </p>

  <button
    onClick={() => setTab('ai_recs')}
    className="mt-8 bg-white text-rose-500 font-black px-8 py-4 rounded-2xl shadow-lg hover:scale-105 transition"
  >
    Mulai AI Scan Sekarang
  </button>

</section>

        {/* USER DASHBOARD */}
{currentTab === 'dashboard' && (

<div className="max-w-7xl mx-auto px-4 py-8">

  <div className="mb-8">
    <h1 className="text-3xl font-extrabold text-gray-900">
      Dashboard Saya
    </h1>

    <p className="text-gray-500 mt-2">
      Selamat datang, {currentUser?.fullName || currentUser?.fullName}
    </p>
  </div>

  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

    <div
      onClick={() => setTab('profile')}
      className="bg-white rounded-3xl p-6 shadow cursor-pointer hover:shadow-lg"
    >
      <h3 className="font-bold text-lg">
        👤 Profil
      </h3>

      <p className="text-sm text-gray-500 mt-2">
        Data akun pengguna
      </p>
    </div>

    <div
      onClick={() => setTab('aiscan')}
      className="bg-white rounded-3xl p-6 shadow cursor-pointer hover:shadow-lg"
    >
      <h3 className="font-bold text-lg">
        📷 AI Scan
      </h3>

      <p className="text-sm text-gray-500 mt-2">
        Analisis wajah & kulit
      </p>
    </div>

    <div
      onClick={() => setTab('history')}
      className="bg-white rounded-3xl p-6 shadow cursor-pointer hover:shadow-lg"
    >
      <h3 className="font-bold text-lg">
        📄 Riwayat
      </h3>

      <p className="text-sm text-gray-500 mt-2">
        Hasil scan sebelumnya
      </p>
    </div>

    <div
      onClick={() => setTab('recommendation')}
      className="bg-white rounded-3xl p-6 shadow cursor-pointer hover:shadow-lg"
    >
      <h3 className="font-bold text-lg">
        🛍️ Produk
      </h3>

      <p className="text-sm text-gray-500 mt-2">
        Rekomendasi produk
      </p>
    </div>

  </div>

</div>

)}

{currentTab === 'profile' && (

<div className="max-w-5xl mx-auto px-4 py-8">

  <button
    onClick={() => setTab('dashboard')}
    className="mb-6 bg-gray-200 px-4 py-2 rounded-xl"
  >
    ← Kembali
  </button>

  <div className="bg-white rounded-3xl p-8 shadow">

    <h2 className="text-2xl font-bold mb-6">
      Profil Pengguna
    </h2>

    <div className="grid md:grid-cols-2 gap-4">

      <div>
        <label className="font-bold">Nama</label>
        <p>{currentUser?.fullName || currentUser?.fullName}</p>
      </div>

      <div>
        <label className="font-bold">Email</label>
        <p>{currentUser?.email}</p>
      </div>

      <div>
        <label className="font-bold">Gender</label>
        <p>{currentUser?.gender}</p>
      </div>

      <div>
        <label className="font-bold">Usia</label>
        <p>{currentUser?.age}</p>
      </div>

      <div>
        <label className="font-bold">Tipe Kulit</label>
        <p>{currentUser?.skinType || '-'}</p>
      </div>

      <div>
        <label className="font-bold">Skin Tone</label>
        <p>{currentUser?.skinTone || '-'}</p>
      </div>

    </div>

  </div>

</div>

)}

        {/* TAB 2: AI RECO & ADVICE SERVICES */}
        {currentTab === 'ai_recs' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-8" 
            id="section-ai-recs-tab"
          >
            
            {/* Header intro of Recommendation Hub */}
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="rounded-full bg-rose-100 text-rose-600 px-3 py-1 text-xs font-bold font-mono tracking-wider">
                GLAD2GLOW BEAUTY BOT & ADVISOR
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                Layanan Khusus Rekomendasi AI
              </h2>
              <p className="text-sm text-gray-600">
                Pindai kulit wajah secara langsung, tentukan skin tone & skin type Anda, serta susun jadwal rutinitas kecantikan personal dalam hitungan detik.
              </p>
            </div>

            {/* Quick configuration summary banner */}
            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center space-x-3.5 text-left">
                <div className="h-12 w-12 rounded-xl bg-rose-100 flex items-center justify-center text-rose-500 shrink-0">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-rose-950">Status Kulit Terdeteksi Saat Ini:</h4>
                  <p className="text-xs text-rose-800">
                    Tone: <strong className="uppercase">{skinParams.skinTone || 'belum diisi/scan'}</strong> • Type: <strong className="uppercase">{skinParams.skinType || 'belum diisi/scan'}</strong>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-rose-700 font-medium">Produk kecantikan yang Anda miliki di lemari:</span>
                <span className="bg-rose-600 text-white text-xs font-mono font-bold px-2.5 py-1 rounded-lg">
                  {ownedProducts.length} Produk
                </span>
              </div>
            </div>

            {/* Bento Grid layout for scanning, routines & makeup guides */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* SIDE-TOP SUB-BAR PART 1-A & 1-B: AI SKIN SCANNER AND CHARACTERISTIC DETERMINATION */}
              <div className="lg:col-span-12 xl:col-span-6 bg-white overflow-hidden rounded-3xl border border-rose-100/70 p-6 shadow-xs flex flex-col space-y-6">
                
                {/* Visual sub-mode switcher */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="text-left space-y-0.5">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center">
                      <Sparkles className="h-5 w-5 text-rose-500 mr-2" />
                      Diagnosa & Rekomendasi Kulit AI
                    </h3>
                    <p className="text-[11px] text-gray-400">Pilih metode panduan diagnostik interaktif Anda</p>
                  </div>

                  {/* Mode Toggles */}
                  <div className="flex bg-neutral-100/95 p-1 rounded-xl w-full sm:w-auto self-stretch sm:self-auto">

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

</div>
</div>

                {/* Sub-mode Content 1: Clickable Face spots */}
                {aiRecMode === 'spots' && (
                  <div className="space-y-4 animate-fadeIn">
                    <p className="text-xs text-stone-500 text-left">
                      <strong>Petunjuk:</strong> Klik salah satu tanda (✦) pada peta wajah di bawah untuk melihat analisis kondisi kelenjar sebum, pori-pori, dan solusi produk Glad2Glow secara instan.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-6 items-center">
                      {/* Stylized Face Graphic on the Left */}
                      <div className="w-full sm:w-1/2 aspect-square relative rounded-2xl bg-gradient-to-b from-rose-50 to-orange-50/50 border border-rose-100/80 p-4 flex items-center justify-center overflow-hidden h-64">
                        {/* Elegant outline face */}
                        <svg className="w-56 h-56 text-rose-200/50" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
                          <path d="M50,12 C31,12 26,27 26,48 C26,71 36,88 50,88 C64,88 74,71 74,48 C74,27 69,12 50,12 Z" strokeLinecap="round" />
                          <path d="M38,44 C42,44 44,47 44,47" strokeLinecap="round" />
                          <path d="M62,44 C58,44 56,47 56,47" strokeLinecap="round" strokeWidth="1.5" />
                          <path d="M50,44 L50,56 L53,56" strokeLinecap="round" />
                          <path d="M42,68 C46,71 54,71 58,68" strokeLinecap="round" />
                          <path d="M45,68 C48,67 52,67 55,68" strokeLinecap="round" />
                        </svg>

                        {faceSpots.map((spot) => {
                          const isSelected = activeFaceSpot === spot.id;
                          return (
                            <button
                              key={spot.id}
                              type="button"
                              onClick={() => {
                                setActiveFaceSpot(spot.id);
                                setSelectedScanTone('fair');
                                setSelectedScanType(spot.recType);
                                setScanResult({
                                  skinTone: 'Light-Medium Skin',
                                  skinType: spot.recType.charAt(0).toUpperCase() + spot.recType.slice(1),
                                  details: spot.desc,
                                  recs: spot.id === 'forehead' ? ['Salicylic Acid', 'Centella Asiatica', 'Niacinamide'] :
                                        spot.id === 'cheeks' ? ['Ceramide', 'Blueberry Extract', 'Hyaluronic Acid'] :
                                        spot.id === 'nose' ? ['Salicylic Acid', 'Peach Retinol', 'Pomegranate'] :
                                        ['Panthenol', 'Centella Asiatica', 'Allantoin']
                                });
                                setSkinParams({
                                  skinTone: 'light',
                                  skinType: spot.recType,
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

                      {/* Diagnostic details for active spot */}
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
                                  // Lock values & update parameter
                                  setSelectedScanType(spot.recType);
                                  triggerToast(`Diagnosa area ${spot.id} berhasil dikunci ke Rekomendasi Rutinitas Anda!`, 'success');
                                }}
                                className="w-full py-2 bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-black rounded-lg transition-all active:scale-98"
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

                {/* Sub-mode Content 2: Moisture Sebum Sandbox */}
                {aiRecMode === 'sandbox' && (
                  <div className="space-y-4 animate-fadeIn">
                    <p className="text-xs text-stone-500 text-left">
                      Sesuaikan tingkat minyak alami dan kelembapan air di bawah. Peta sirkulasi sel akan bermorfosis bentuk dan mendeteksi kategori kulit secara dinamis.
                    </p>

                    <div className="bg-stone-50/80 p-4 rounded-2xl border border-stone-100 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                      {/* Range Controls */}
                      <div className="md:col-span-7 space-y-4 text-left">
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
                                skinType: calc.type.replace('Skin ', ''),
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
                                skinType: calc.type.replace('Skin ', ''),
                                details: calc.desc,
                                recs: calc.recs
                              });
                            }}
                            className="w-full accent-emerald-400 h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Morphing avatar display */}
                      <div className="md:col-span-5 flex flex-col items-center justify-center space-y-1.5">
                        {(() => {
                          const stateVal = getDynamicSandboxType(sebumLevel, moistureLevel);
                          const borderRadiusStyle = `${25 + moistureLevel/2.5}% ${75 - sebumLevel/2.5}% ${45 + sebumLevel/2.5}% ${55 - moistureLevel/2.5}% / ${50 + sebumLevel/3}% ${50 - moistureLevel/3}% ${50 + moistureLevel/3}% ${50 - sebumLevel/3}%`;
                          return (
                            <>
                              <div
                                className={`w-22 h-22 transition-all duration-350 shadow-inner`}
                                style={{ 
                                  borderRadius: borderRadiusStyle,
                                  backgroundImage: stateVal.avatarBg.includes('from-') ? undefined : `${stateVal.avatarBg}`,
                                  background: stateVal.avatarBg.includes('gradient') ? stateVal.avatarBg.replace('bg-gradient-to-tr ', 'linear-gradient(135deg, ') : undefined
                                }}
                              />
                              <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-widest mt-1">
                                STRUKTUR CELL-BARRIER
                              </span>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Output report details */}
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
                            <span className="text-[10px] text-zinc-400 font-bold uppercase font-mono">Bahan Aktif Seimbang:</span>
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
                              className="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-black transition-all hover:scale-102 cursor-pointer"
                            >
                              Terapkan Diagnosa
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Sub-mode Content 3: Webcam Camera stream integration (Full backwards compatibility) */}
                {aiRecMode === 'webcam' && (
                  <div className="space-y-4 animate-fadeIn">
                    
                    {/* Simulated Webcam video display screen */}
                    <div className="relative rounded-2xl bg-neutral-900 overflow-hidden aspect-video border border-neutral-850 flex flex-col items-center justify-center text-white">
                      
                      {/* Camera view */}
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
                            <p className="text-xs font-semibold text-neutral-300">Kamera Selfie Istirahat</p>
                            <p className="text-[10px] text-neutral-500">Aktifkan untuk pemindaian langsung berbasis AI</p>
                          </div>
                        </div>
                      )}

                      {/* Dynamic futuristic scan matrix overlay line */}
                      {(isCapturing || scanningEffect) && (
                        <div className="absolute inset-x-0 top-0 h-1 bg-rose-400 shadow-md shadow-rose-300 animate-bounce transition-all z-20"></div>
                      )}

                      {/* Scanning Text overlay */}
                      {scanningEffect && (
                        <div className="absolute inset-0 bg-black/60 z-30 flex flex-col items-center justify-center space-y-3">
                          <RefreshCw className="h-8 w-8 text-rose-400 animate-spin" />
                          <p className="text-xs font-mono font-bold text-rose-200">Menganalisis matriks piksel wajah Glad2Glow...</p>
                        </div>
                      )}

                      {/* Realtime FPS indicator purely aesthetic */}
                      <div className="absolute top-3 left-3 bg-black/45 backdrop-blur-md rounded px-2 py-0.5 text-[9px] font-mono tracking-widest text-emerald-400 border border-emerald-950">
                        AI LIVE REAL-TIME INSTANT FEED
                      </div>
                    </div>

                    {/* Camera controller actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-neutral-50 p-4 rounded-2xl">
                      {isCapturing ? (
                        <div className="flex space-x-2 w-full sm:w-auto">
                          <button
                            onClick={captureAndAnalyzeSkin}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1.5 rounded-xl bg-rose-500 text-white font-extrabold text-xs px-4 py-2.5 hover:bg-rose-600 transition-all cursor-pointer"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Analisis Sekarang</span>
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
  onClick={() => {

    if (!currentUser) {

      setShowScanLoginModal(true);

      return;
    }

    startCamera();

  }}
  className="inline-flex items-center space-x-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs px-4 py-2.5 transition-all shadow-sm cursor-pointer"
>
  <Camera className="h-3.5 w-3.5" />
  <span>Gunakan Kamera Wajah</span>
</button>
                      )}

                      {/* Selection Manual Dropdown selectors for simulation fallback */}
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="text-left">
                          <label className="block text-[9px] font-mono text-gray-400 font-extrabold">SIFAT KULIT SIMULASI:</label>
                          <div className="flex space-x-1">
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
                              <option value="oily">Berminyak (Oily)</option>
                              <option value="dry">Kering (Dry)</option>
                              <option value="sensitive">Sensitif</option>
                              <option value="combination">Kombinasi</option>
                              <option value="normal">Normal</option>
                            </select>
                          </div>
                        </div>
                        
                        {!isCapturing && (
                          <button
                            onClick={captureAndAnalyzeSkin}
                            className="rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black px-3 py-2 transition-all self-end cursor-pointer"
                            title="Simulasikan analitika kulit jika tidak ada webcam"
                          >
                            Pindai Cepat
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Shared Output Panel */}
                {scanResult && aiRecMode === 'webcam' && (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 text-left space-y-3 animate-fadeIn">
                    <div className="flex items-center space-x-2 text-emerald-800">
                      <Check className="h-5 w-5 bg-emerald-500 text-white rounded-full p-0.5" />
                      <h4 className="text-sm font-extrabold font-mono text-emerald-950 uppercase">Hasil Diagnosa AI Kulit:</h4>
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
                      <p className="text-[10px] text-zinc-400 font-mono font-bold uppercase">Bahan Aktif Relevan Terbaik Glad2Glow:</p>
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

                {/* Disclaimer info */}
                <p className="text-[10px] text-gray-400 text-center italic">
                  Note: Halaman AI rekomendasi tidak menyimpan data riwayat medis. Anda bisa melakukan perulangan diagnosis secara bebas dan langsung mengunduh/menscreenshot hasil panduan ini kapan saja.
                </p>
              </div>

              {/* ACTION MODULE 3: 14 DAYS COMPLEX ROUTINE INGREDIENT EXCLUSION RULES ENGINE */}
              <div className="lg:col-span-12 xl:col-span-6 bg-white rounded-3xl border border-rose-100/70 p-6 shadow-xs space-y-6 text-left">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center">
                    <Calendar className="h-5 w-5 text-rose-500 mr-2" />
                    3. Kategori 14-Hari Skincare Rutinitas
                  </h3>
                  <p className="text-xs text-gray-500">
                    Sistem akan menyusun langkah demi langkah pemakaian skincare pagi & malam selama 14 hari penuh. Aturan keras: memisahkan pemakaian retinol dan vitamin c agar menghindari breakout.
                  </p>
                </div>

                <div className="bg-rose-50/50 rounded-2xl p-4 border border-rose-100 space-y-3">
                  <h4 className="text-xs font-bold text-rose-950 flex items-center">
                    <AlertTriangle className="h-4 w-4 text-rose-500 mr-1 shrink-0" />
                    Aturan Kimia Skincare Terpadu (Anti-Iritasi):
                  </h4>
                  <ul className="text-xs text-rose-800 space-y-1.5 list-disc pl-4 leading-relaxed">
                    <li><strong>Vitamin C (Jeju Tangerine)</strong>: Tidak boleh digabung di satu waktu yang sama dengan <strong>Retinol (Peach Retinol)</strong>.</li>
                    <li>Sistem AI akan otomatis memisahkan Vit C untuk slot Pagi dan Retinol khusus untuk slot Malam.</li>
                    <li>Kami mengaplikasikan siklus adaptif (2-3 kali seminggu untuk retinol) guna melindungi regenerasi baru sel kulit Anda.</li>
                  </ul>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={generateSkincareRoutine}
                    disabled={loadingSchedule}
                    className="flex-1 inline-flex justify-center items-center space-x-2 rounded-2xl bg-rose-500 text-white font-extrabold text-sm px-5 py-4 hover:bg-rose-600 disabled:bg-rose-300 transition-all shadow-md shadow-rose-200"
                  >
                    {loadingSchedule ? (
                      <>
                        <RefreshCw className="h-5 w-5 animate-spin" />
                        <span>Menyinkronkan Kimia Kulit...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5" />
                        <span>Rancang Rutinitas 14 Hari</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setRoutineSchedule(null);
                      triggerToast('Sistem rutinitas telah diulangi! Silakan rancang kembali tanpa perlu menyimpan data lama.', 'info');
                    }}
                    className="rounded-2xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-semibold px-4 py-4 text-gray-600"
                    title="Buat Ulang / Reset Formulir"
                  >
                    Batal/Ulangi
                  </button>
                </div>

                 {/* Schedule Display Output */}
                 {routineSchedule && (
                   <div className="space-y-4" id="routine-calendar-container">
                     
                     {/* Summary text */}
                     <div className="bg-neutral-800 text-neutral-100 p-4 rounded-2xl">
                       <p className="text-xs font-mono text-rose-300 font-bold uppercase tracking-wider">Laporan Formula AI:</p>
                       <p className="text-xs mt-1 text-neutral-300 leading-relaxed">{routineSchedule.summary}</p>
                       <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-400 border-t border-zinc-700 pt-2">
                         <span>Penyusun: Glad2Glow Core Engine v1.0</span>
                         <span className="text-rose-400 font-bold uppercase">HANYA BISA DI SCREENSHOT/PRINT 📷</span>
                       </div>
                     </div>

                     {/* Progress tracker dashboard */}
                     <div className="bg-rose-50/70 border border-rose-100 p-4 rounded-2xl space-y-2.5 text-left">
                       <div className="flex justify-between items-center">
                         <h4 className="text-xs font-black text-rose-950 uppercase tracking-wide">🏆 Progres Tantangan 14 Hari Barrier:</h4>
                         <span className="font-mono text-xs font-black text-rose-600 bg-white border border-rose-200 px-2 py-0.5 rounded-lg">
                           {completedRoutineDays.length} / 14 Hari Selesai ({Math.round((completedRoutineDays.length / 14) * 100)}%)
                         </span>
                       </div>

                       <div className="w-full bg-neutral-200 h-2.5 rounded-full overflow-hidden shadow-inner">
                         <div 
                           className="bg-gradient-to-r from-rose-400 to-rose-600 h-full rounded-full transition-all duration-500 ease-out"
                           style={{ width: `${(completedRoutineDays.length / 14) * 100}%` }}
                         />
                       </div>

                       <div className="flex items-center justify-between">
                         <p className="text-[10px] text-rose-800 leading-snug">
                           {completedRoutineDays.length === 14 
                             ? "🎉 Hebat sekali! Seluruh tantangan diselesaikan dengan prima!" 
                             : "Lacak kedisiplinan skincare Anda setiap hari dengan menandai checklist di bawah!"}
                         </p>
                         {completedRoutineDays.length > 0 && (
                           <button 
                             type="button" 
                             onClick={() => {
                               setCompletedRoutineDays([]);
                               triggerToast('Progres tantangan direset.', 'info');
                             }}
                             className="text-[9px] font-mono text-rose-500 hover:text-rose-700 underline cursor-pointer"
                           >
                             Reset Progres
                           </button>
                         )}
                       </div>
                     </div>

                     {/* Scrollable calendar cells */}
                     <div className="max-h-96 overflow-y-auto space-y-3.5 pr-2 scrollbar-thin scrollbar-thumb-rose-200">
                       {routineSchedule.schedule?.map((item) => {
                         const isDone = completedRoutineDays.includes(item.day);
                         return (
                           <div 
                             key={item.day}
                             className={`rounded-2xl p-4.5 border transition-all duration-300 text-left ${
                               isDone 
                                 ? 'bg-emerald-50/40 border-emerald-200/60 shadow-xs' 
                                 : 'bg-neutral-50 border-rose-100/40 hover:border-rose-200/50'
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
                                     triggerToast(`Hari ke-${item.day} ditandai belum selesai.`, 'info');
                                   } else {
                                     setCompletedRoutineDays(prev => [...prev, item.day]);
                                     triggerToast(`Mantap! Hari ke-${item.day} berhasil diselesaikan. Skin barrier makin terawat! 🍀`, 'success');
                                   }
                                 }}
                                 className={`px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wide transition-all border flex items-center space-x-1 hover:scale-102 cursor-pointer ${
                                   isDone
                                     ? 'bg-emerald-100/90 text-emerald-800 border-emerald-300'
                                     : 'bg-white text-stone-700 border-neutral-200 hover:bg-neutral-100'
                                 }`}
                               >
                                 <Check className="h-3 w-3" />
                                 <span>{isDone ? 'Selesai' : 'Tandai Selesai'}</span>
                               </button>
                             </div>

                             <div className="mt-3.5 grid grid-cols-1 md:grid-cols-2 gap-4">
                               {/* Morning steps */}
                               <div className="space-y-1">
                                 <p className="text-[10px] font-black text-amber-600 uppercase tracking-wider font-mono">🌅 UTINITAS PAGI</p>
                                 <ul className="text-xs text-stone-700 space-y-1.5 pl-2 border-l-2 border-amber-200/80">
                                   {item.morning.map((step, idx) => (
                                     <li key={idx} className="flex items-start">
                                       <span className="text-rose-400 font-bold mr-1">•</span>
                                       <span>{step}</span>
                                     </li>
                                   ))}
                                 </ul>
                               </div>

                               {/* Night steps */}
                               <div className="space-y-1">
                                 <p className="text-[10px] font-black text-indigo-700 uppercase tracking-wider font-mono">🌌 RUTINITAS MALAM</p>
                                 <ul className="text-xs text-stone-700 space-y-1.5 pl-2 border-l-2 border-indigo-200/80">
                                   {item.evening.map((step, idx) => (
                                     <li key={idx} className="flex items-start">
                                       <span className="text-rose-400 font-bold mr-1">•</span>
                                       <span>{step}</span>
                                     </li>
                                   ))}
                                 </ul>
                               </div>
                             </div>

                             <div className="mt-3.5 bg-white/95 p-3 rounded-xl border border-neutral-100 text-xs text-stone-600 leading-relaxed">
                               <strong>💡 Tips Hari Ini:</strong> {item.note}
                             </div>
                           </div>
                         );
                       })}
                     </div>

                     {/* Screenshot action utility */}
                     <div className="bg-rose-50 border border-dashed border-rose-200 rounded-xl p-3 text-center">
                       <p className="text-xs text-rose-800 font-semibold">
                         📸 Silakan ambil tangkapan layar (screenshot) jadwal ini demi kenyamanan akses offline pribadi Anda!
                       </p>
                     </div>
                   </div>
                 )}
              </div>

              {/* ACTION MODULE 4: MAKEUP RECOMMENDATIONS BASE GUIDE */}
              <div className="lg:col-span-12 bg-white rounded-3xl border border-rose-100/70 p-6 shadow-xs text-left space-y-6">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center">
                    <Sparkles className="h-5 w-5 text-rose-500 mr-2" />
                    4. Rekomendasi Makeup Glad2Glow Berdasarkan Profil Kulit Anda
                  </h3>
                  <p className="text-xs text-gray-500">
                    Sistem pintar mengalkulasi kecocokan rona cushion, coverage base, hingga pulasan lip balm penyeimbang dewy natural sesuai nada skin barrier yang dideteksi.
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={generateMakeupRecommendations}
                    disabled={loadingMakeup}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-2 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-sm px-6 py-4 transition-all"
                  >
                    {loadingMakeup ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin text-rose-300" />
                        <span>Menganalisis Rona...</span>
                      </>
                    ) : (
                      <>
                        <Compass className="h-4 w-4 text-rose-400" />
                        <span>Hitung Rekomendasi Makeup</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setMakeupRecs(null);
                      triggerToast('Rekomendasi makeup telah disetel ulang!', 'info');
                    }}
                    className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-4 text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
                  >
                    Ulangi
                  </button>
                </div>

                {/* Makeup results display */}
                {makeupRecs && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-rose-50/20 p-5 rounded-3xl border border-rose-100/80">
                    
                    {/* Left Column Steps */}
                    <div className="md:col-span-7 space-y-4">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-500">
                        PANDUAN HOLOGRAFIS TUTORIAL MAKEUP:
                      </h4>
                      <div className="space-y-3">
                        {makeupRecs.steps?.map((step: any, idx: number) => (
                          <div key={idx} className="bg-white p-4 rounded-xl border border-rose-100/40 flex items-start space-x-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold">
                              {idx + 1}
                            </span>
                            <div>
                              <p className="text-xs font-extrabold text-gray-900">{step.phase}</p>
                              <p className="text-xs text-gray-600 mt-1 leading-relaxed">{step.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right Column Tips and Shopping Advice */}
                    <div className="md:col-span-5 space-y-4">
                      <div className="bg-white p-5 rounded-2xl border border-rose-100/50 space-y-3">
                        <h5 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-600 flex items-center">
                          <BookOpen className="h-4 w-4 mr-1.5 text-amber-500" />
                          Tips Khusus Ahli Kecantikan:
                        </h5>
                        <ul className="text-xs text-stone-700 space-y-2.5 leading-relaxed">
                          {makeupRecs.tips?.map((tip: string, i: number) => (
                            <li key={i} className="flex items-start">
                              <Check className="h-4 w-4 text-emerald-500 mr-1.5 shrink-0" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex flex-col space-y-2 text-left">
                        <p className="text-xs font-extrabold text-orange-950">Dapatkan Produk Glad2Glow Diatas:</p>
                        <p className="text-[11px] text-orange-800 leading-relaxed">
                          Seluruh cushion, lip matte balm, dan tabir surya Glad2Glow orisinil tersedia di Shopee dengan diskon khusus MVP!
                        </p>
                        <button
                          onClick={() => {
                            setTab('catalog');
                            setCategoryFilter('makeup');
                          }}
                          className="mt-2 inline-flex items-center space-x-1 justify-center rounded-xl bg-orange-500 text-white text-xs font-bold py-2 hover:bg-orange-600 transition-all"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          <span>Klik Lihat Makeup di Katalog</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: ABOUT / TENTANG */}
        {currentTab === 'about' && (
          <div className="max-w-4xl mx-auto space-y-8 text-left" id="section-about-tab">

  <div className="text-center space-y-2">
    <span className="rounded-full bg-rose-100 text-rose-500 px-3 py-1 text-xs font-bold">
      INFO AKADEMIK GLAD2GLOW
    </span>

    <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
      Tentang Kami
    </h2>

    <p className="text-sm text-gray-500">
      Platform AI Beauty Advisor untuk membantu pengguna memahami kondisi kulit dan menemukan produk yang tepat.
    </p>
  </div>

  {/* Banner Tentang Website */}
  <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-rose-950 text-white shadow-xl shadow-rose-950/20 p-8 border border-neutral-800 relative">

    <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-rose-500/10 blur-3xl"></div>

    <div className="relative z-10">
      <span className="inline-flex items-center rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 px-3 py-1 text-[10px] font-bold font-mono tracking-widest uppercase">
        AI BEAUTY ADVISOR PLATFORM
      </span>

      <h3 className="mt-4 text-3xl font-black leading-tight">
        Mengenal Glad2Glow AI Beauty Advisor
      </h3>

      <p className="mt-4 text-sm text-neutral-300 leading-relaxed">
        Glad2Glow AI Beauty Advisor merupakan platform digital berbasis
        Artificial Intelligence (AI) yang membantu pengguna memahami
        kondisi kulit, mendapatkan rekomendasi produk yang sesuai,
        serta menyusun rutinitas skincare yang aman dan efektif.
      </p>

      <p className="mt-4 text-sm text-neutral-300 leading-relaxed">
        Sistem mengintegrasikan analisis skin tone, identifikasi skin type,
        rekomendasi produk berbasis Google Gemini AI, chatbot kecantikan,
        dan penyusunan jadwal skincare 14 hari dalam satu aplikasi yang
        mudah digunakan.
      </p>
    </div>

    <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-5"></div>
  </div>

  {/* Tentang dan Cara Kerja */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

    <div className="bg-white p-6 rounded-3xl border border-rose-100/50 space-y-4">
      <h3 className="text-lg font-bold text-rose-600">
        Tujuan Pengembangan
      </h3>

      <p className="text-xs text-stone-600 leading-relaxed">
        Glad2Glow dikembangkan untuk membantu pengguna memahami kondisi
        kulit secara lebih baik melalui bantuan teknologi AI sehingga
        proses pemilihan produk skincare dan makeup menjadi lebih mudah,
        cepat, dan sesuai kebutuhan.
      </p>

      <p className="text-xs text-stone-600 leading-relaxed">
        Platform ini juga bertujuan memberikan edukasi mengenai perawatan
        kulit yang aman melalui rekomendasi bahan aktif dan penyusunan
        rutinitas skincare yang terstruktur.
      </p>
    </div>

    <div className="bg-neutral-900 text-white p-6 rounded-3xl space-y-4">
      <h3 className="text-lg font-bold text-rose-300">
        Cara Kerja Website
      </h3>

      <ul className="text-xs text-neutral-300 space-y-3">

        <li>✔ Pengguna melakukan registrasi dan mengisi profil kulit.</li>

        <li>✔ Sistem melakukan analisis skin tone dan skin type menggunakan AI Scanner.</li>

        <li>✔ Google Gemini AI menganalisis kebutuhan perawatan kulit pengguna.</li>

        <li>✔ Sistem memberikan rekomendasi produk Glad2Glow yang sesuai.</li>

        <li>✔ Website menyusun jadwal skincare selama 14 hari.</li>

        <li>✔ Pengguna dapat berkonsultasi melalui chatbot AI dan membeli produk melalui marketplace.</li>

      </ul>
    </div>

  </div>

            {/* Scientific Ingredients Grid */}
            <div className="bg-white p-8 rounded-3xl border border-rose-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Formula Glad2Glow Skin Science</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-sky-50 text-sky-950 border border-sky-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider">5% Ceramide (Blueberry)</h4>
                  <p className="text-[11px] text-sky-800 mt-1">Mengunci kadar air mikro di lapisan epidermis, merajut kembali rajutan elastin skin barrier yang pecah ditiup polusi luar.</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-950 border border-emerald-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider">Centella Allantoin</h4>
                  <p className="text-[11px] text-emerald-800 mt-1">Zat dingin alami yang mendinginkan jerawat meradang bernanah merah dalam rentang waktu singkat.</p>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 text-amber-950 border border-amber-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider">Peach Retinol Active</h4>
                  <p className="text-[11px] text-amber-800 mt-1">Mengakomodasi perputaran regenerasi kulit di malam hari agar pori-pori mengecil dan kerutan tumpas bersih.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CONTACT / KONTAK */}
        {currentTab === 'contact' && (
          <div className="max-w-4xl mx-auto space-y-8 text-left" id="section-contact-tab">
            <div className="text-center space-y-2">
              <span className="rounded-full bg-rose-100 text-rose-500 px-3 py-1 text-xs font-bold">PUSAT BANTUAN PELANGGAN</span>
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Kontak Glad2Glow</h2>
              <p className="text-sm text-gray-500">Hubungi tim customer care kami untuk info distribusi distributor, kritik, maupun kolaborasi kecantikan.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Info columns */}
              <div className="bg-white p-6 rounded-3xl border border-rose-100/70 space-y-6">
                <h3 className="text-lg font-bold text-gray-900">Kantor pusat Glad2Glow Indonesia</h3>
                
                <div className="space-y-4">
                  <div className="flex items-start space-x-3 text-xs">
                    <MapPin className="h-5 w-5 text-rose-500 shrink-0" />
                    <div>
                      <p className="font-bold text-gray-900">Alamat Korespondensi:</p>
                      <p className="text-stone-600 mt-0.5">Sudirman Central Business District (SCBD), Tower 4A Lt. 12, Senayan, Kebayoran Baru, Jakarta Selatan, 12190</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 text-xs">
                    <Mail className="h-5 w-5 text-rose-500 shrink-0" />
                    <div>
                      <p className="font-bold text-gray-900">Surel Layanan Konsumen:</p>
                      <p className="text-rose-600 mt-0.5 font-bold hover:underline cursor-pointer">support@glad2glow.co.id</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 text-xs">
                    <Phone className="h-5 w-5 text-rose-500 shrink-0" />
                    <div>
                      <p className="font-bold text-gray-900">Layanan WhatsApp (Senin - Jumat 09:00 - 18:00):</p>
                      <p className="text-stone-600 mt-0.5">+62 811-9258-2224</p>
                    </div>
                  </div>
                </div>

                <hr className="border-rose-50" />

                <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                  <h4 className="text-xs font-bold text-rose-950">Informasi Shopee Merchant Resmi:</h4>
                  <p className="text-[11px] text-rose-800 leading-relaxed mt-1">
                    Seluruh pengiriman Glad2Glow dilindungi asuransi Shopee dan memiliki garansi retur jika segel blueberry moisturizer pecah saat unboxing. Hubungi kami beserta bukti video unboxing secara lengkap!
                  </p>
                </div>
              </div>

              {/* Feed Contact form Mock */}
              <div className="bg-neutral-900 text-white p-6 rounded-3xl space-y-4">
                <h3 className="text-lg font-bold text-rose-300">Kirim Pesan Cepat</h3>
                <p className="text-xs text-neutral-400">Tim representatif Glad2Glow akan segera membalas pesan Anda dalam kurun waktu 1x24 jam kerja.</p>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  triggerToast('Pesan konsultasi Anda telah dikirim! Terima kasih.', 'success');
                }} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-mono uppercase font-bold text-neutral-400">Nama Pengirim</label>
                    <input 
                      type="text" 
                      placeholder="Masukkan nama lengkap Anda..."
                      required
                      className="mt-1 w-full bg-neutral-800 text-white rounded-lg px-3 py-2 text-xs border border-neutral-700 focus:outline-hidden focus:border-rose-400 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase font-bold text-neutral-400">Email Anda</label>
                    <input 
                      type="email" 
                      placeholder="contoh@gmail.com"
                      required
                      className="mt-1 w-full bg-neutral-800 text-white rounded-lg px-3 py-2 text-xs border border-neutral-700 focus:outline-hidden focus:border-rose-400 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase font-bold text-neutral-400">Sektor Masalah / Subjek</label>
                    <select 
                      className="mt-1 w-full bg-neutral-800 text-white rounded-lg px-3 py-1.5 text-xs border border-neutral-700 focus:outline-hidden"
                    >
                      <option>Keluhan Kualitas Produk (Biru/Pink/Hijau)</option>
                      <option>Gagal Menemukan Produk di Shopee</option>
                      <option>Kemungkinan Kemitraan Afiliasi Glad2Glow</option>
                      <option>Saran Fitur AI Skincare Tracker</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase font-bold text-neutral-400">Badan Pesan</label>
                    <textarea 
                      rows={3}
                      placeholder="Tulis detail keluhan Anda secara mendetail..."
                      required
                      className="mt-1 w-full bg-neutral-800 text-white rounded-lg p-3 text-xs border border-neutral-700 focus:outline-hidden focus:border-rose-400 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs py-3 rounded-xl shadow-md transition-all"
                  >
                    Kirim Pesan Layanan
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: USER PROFILE VIEW AND HISTORIC SAVED ROUTINE */}
        {currentTab === 'profile' && currentUser && (
          <div className="max-w-4xl mx-auto space-y-8 text-left" id="section-profile-tab">
            
            <div className="bg-white p-8 rounded-3xl border border-rose-100 flex flex-col md:flex-row items-center gap-6 shadow-sm">
              <div className="h-20 w-20 rounded-full bg-rose-400 flex items-center justify-center text-white text-3xl font-black shrink-0">
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>

              <div className="space-y-1.5 flex-1 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <h3 className="text-xl font-extrabold text-gray-900">{currentUser.fullName}</h3>
                  <span className="rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold px-2.5 py-0.5 uppercase font-mono">
                    Glower Certified
                  </span>
                </div>
                <p className="text-xs text-gray-500">Surel Autentikasi: {currentUser.email}</p>
                
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-rose-50/50 p-2 text-center rounded-xl border border-rose-100/50">
                    <p className="text-[10px] text-gray-400">Jenis Kelamin</p>
                    <p className="text-xs font-bold text-stone-800">{currentUser.gender}</p>
                  </div>
                  <div className="bg-rose-50/50 p-2 text-center rounded-xl border border-rose-100/50">
                    <p className="text-[10px] text-gray-400">Umur</p>
                    <p className="text-xs font-bold text-stone-800">{currentUser.age} Tahun</p>
                  </div>
                  <div className="bg-rose-50/50 p-2 text-center rounded-xl border border-rose-100/50">
                    <p className="text-[10px] text-gray-400">Tipe Kulit</p>
                    <p className="text-xs font-bold text-stone-800 text-rose-700 uppercase">{currentUser.skinType || 'belum scan'}</p>
                  </div>
                  <div className="bg-rose-50/50 p-2 text-center rounded-xl border border-rose-100/50">
                    <p className="text-[10px] text-gray-400">Warna Kulit</p>
                    <p className="text-xs font-bold text-stone-800 text-rose-700 uppercase">{currentUser.skinTone || 'belum scan'}</p>
                  </div>
                </div>

                {currentUser.address && (
                  <p className="text-xs text-gray-600 pt-2">
                    📍 Alamat Pengiriman: <strong>{currentUser.address}</strong>
                  </p>
                )}
              </div>
            </div>

            {/* Persistence of historic routine parameters */}
            <div className="bg-white p-6 rounded-3xl border border-rose-100 space-y-4">
              <h4 className="text-sm font-extrabold text-gray-900 flex items-center">
                <FileText className="h-5 w-5 text-rose-500 mr-2" />
                Rutinitas Tersimpan Anda saat ini:
              </h4>

              {currentUser.savedRoutine ? (
                <div className="space-y-3">
                  <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl border border-emerald-100 text-xs text-left">
                    Sistem mendeteksi jadwal rutinitas 14 hari Anda berhasil dimuat ulang dari database internal Laravel API. Anda dapat menggantinya kapan saja dengan mendaftarkan produk baru di Katalog dan menekan tombol buat ulang.
                  </div>
                  <button
                    onClick={() => {
                      try {
                        const parsed = JSON.parse(currentUser.savedRoutine!);
                        setRoutineSchedule(parsed);
                        setTab('ai_recs');
                        triggerToast('Data rutinitas berhasil dialihkan ke tab Rekomendasi untuk ditunjukkan!', 'success');
                      } catch (err) {
                        triggerToast('Gagal memformat rutinitas terunduh.', 'error');
                      }
                    }}
                    className="inline-flex items-center space-x-2 text-xs font-extrabold bg-rose-500 hover:bg-rose-600 text-white rounded-xl px-4 py-2.5 transition-all"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Lihat &amp; Edit Kalender Skincare 14-Hari Anda</span>
                  </button>
                </div>
              ) : (
                <div className="bg-neutral-50 p-8 rounded-2xl border border-dashed border-neutral-200 text-center space-y-3">
                  <HelpCircle className="h-10 w-10 text-neutral-300 mx-auto" />
                  <div>
                    <h5 className="text-xs font-bold text-neutral-700">Belum Ada Rutinitas yang Tersimpan</h5>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Buka halaman Rekomendasi AI dan klik "Rancang Rutinitas 14 Hari" terlebih dahulu.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: BACKEND PORTAL ADMIN PANEL */}
        {currentTab === 'admin' && currentAdmin && (
          <div className="space-y-8 text-left" id="section-admin-tab">
            <div className="bg-rose-600 text-white p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-xl shadow-rose-200">
              <div className="space-y-1 z-10 text-left">
                <span className="bg-white/20 text-yellow-300 rounded px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase">
                  ADMINISTRATOR LEVEL ONE Secure
                </span>
                <h2 className="text-2xl font-black">Portal Manajemen &amp; Kelola Database</h2>
                <p className="text-xs text-rose-100">
                  Selamat Datang, <strong>{currentAdmin.fullName}</strong> ({currentAdmin.role}). Tambah, modifikasi katalog produk, rilis pamflet promo, dan ketahui statistik pengguna.
                </p>
              </div>

              {/* Quick stats columns */}
              <div className="flex gap-4 z-10 shrink-0">
                <div className="bg-white/10 px-4 py-3 rounded-2xl border border-white/10 text-center min-w-[100px]">
                  <p className="text-[10px] text-rose-200 font-mono">TOTAL PRODUK</p>
                  <p className="text-2xl font-black">{products.length}</p>
                </div>
                <div className="bg-white/10 px-4 py-3 rounded-2xl border border-white/10 text-center min-w-[100px]">
                  <p className="text-[10px] text-rose-200 font-mono">PENGGUNA AKTIF</p>
                  <p className="text-2xl font-black">{registeredUsers.length || '1'}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Add admin user and details */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Section Admin Profil Biodata */}
                <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
                  <h3 className="text-sm font-extrabold uppercase text-gray-900 tracking-wider">
                    Biodata Admin &amp; Personel
                  </h3>
                  <div className="bg-neutral-50 p-4 rounded-xl space-y-2 text-xs">
                    <p className="text-stone-500">Nama Petugas:</p>
                    <p className="font-bold text-gray-900">{currentAdmin.fullName}</p>
                    <p className="text-stone-500 pt-1">Surel Resmi:</p>
                    <p className="font-bold text-gray-900">{currentAdmin.email}</p>
                    <p className="text-stone-500 pt-1">Otoritas Tingkatan:</p>
                    <p className="font-bold text-rose-600">{currentAdmin.role}</p>
                  </div>
                </div>

                {/* Sub-form: Add Admin User */}
                <form onSubmit={handleCreateAdmin} className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
                  <h3 className="text-sm font-extrabold uppercase text-gray-900 tracking-wider">
                    Tambah Petugas/Admin Baru
                  </h3>
                  
                  <div className="space-y-3.5 text-xs">
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold">Nama Lengkap Admin</label>
                      <input 
                        type="text" 
                        placeholder="Meyrisa Admin" 
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        required
                        className="mt-1 w-full bg-neutral-100 border-0 rounded-lg p-2 text-stone-800"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold">Email Admin Baru</label>
                      <input 
                        type="email" 
                        placeholder="admin_baru@gmail.com" 
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        required
                        className="mt-1 w-full bg-neutral-100 border-0 rounded-lg p-2 text-stone-800"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-neutral-900 hover:bg-black text-rose-300 font-extrabold text-xs py-2.5 rounded-xl shadow-xs"
                    >
                      Daftarkan Admin
                    </button>
                  </div>
                </form>

                {/* List registered admins */}
                <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
                  <h4 className="text-xs font-bold text-stone-700">Personel Administrator Terdaftar:</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {adminUsers.map((a, i) => (
                      <div key={i} className="p-2.5 bg-neutral-50 rounded-xl border border-stone-100 text-xs">
                        <p className="font-bold text-stone-800">{a.fullName}</p>
                        <p className="text-[10px] text-stone-500">{a.email} ({a.role || 'Admin'})</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Catalogs management form (Add Product) */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* Form Add Product */}
                <form onSubmit={handleCreateProduct} className="bg-white rounded-3xl border border-stone-200 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-stone-900">
                      Tambah Produk Glad2Glow Baru yang dijual
                    </h3>
                    <span className="rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5">
                      Laraveles Model Sync
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-stone-600">Nama Produk Glad2Glow *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Glad2Glow Blueberry 5% Ceramide..." 
                        value={newProductName}
                        onChange={(e) => setNewProductName(e.target.value)}
                        required
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2.5"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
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

                    <div className="md:col-span-2">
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
                      <label className="block font-bold text-stone-600">Rute URL Pembelian Shopee / URL API</label>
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
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-sm py-3.5 rounded-2xl transition-all"
                  >
                    Simpan Produk Baru ke Database Laravel
                  </button>
                </form>

                {/* Sub-form: Add Promo Pamphlet */}
                <form onSubmit={handleCreateBanner} className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 text-xs shadow-xs">
                  <h3 className="text-sm font-extrabold text-stone-900 uppercase">
                    Tambahkan Pamflet Promo / Banner Diskon Baru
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
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600">Tekstur Diskon / Tagline *</label>
                      <input 
                        type="text" 
                        placeholder="Hemat Hingga 50% & Gratis Ongkir" 
                        value={newBannerDiscount}
                        onChange={(e) => setNewBannerDiscount(e.target.value)}
                        required
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2"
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
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600">Gambar URL Pamflet Landscape</label>
                      <input 
                        type="text" 
                        placeholder="https://images.unsplash.com/..." 
                        value={newBannerImage}
                        onChange={(e) => setNewBannerImage(e.target.value)}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600">Tautan Pengalihan (Link Shopee)</label>
                      <input 
                        type="text" 
                        placeholder="https://shopee.co.id/..." 
                        value={newBannerLink}
                        onChange={(e) => setNewBannerLink(e.target.value)}
                        className="mt-1 w-full bg-stone-100 border-0 rounded-xl p-2"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold py-3 rounded-2xl transition-all"
                  >
                    Publikasikan Pamflet Diskon Baru
                  </button>
                </form>

                {/* List registered users in DB */}
                <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-3">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-500">
                    SENSUS DATA PENGGUNA TER DAFTAR (LARAVEL MODEL):
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-neutral-50 uppercase text-stone-400 font-bold">
                        <tr>
                          <th className="p-3">Nama</th>
                          <th className="p-3">Email</th>
                          <th className="p-3">Umur</th>
                          <th className="p-3">Jenis Kulit</th>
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

      {/* CHATBOT FLOATING FLOATING COMPONENT DOCK */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end" id="circular-chatbot-dock">
        
        {/* Toggleable Chat terminal window */}
        {chatOpen && (
          <div 
            className="mb-4 w-80 sm:w-96 rounded-3xl bg-white border border-rose-100 shadow-2xl shadow-rose-200/80 overflow-hidden flex flex-col h-[500px]"
            id="floating-chatbot-panel"
          >
            {/* Header window */}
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
                  <p className="text-[10px] text-rose-50 font-mono tracking-widest uppercase">Asisten Kecerdasan Buatan</p>
                </div>
              </div>
              <button 
                onClick={() => setChatOpen(false)}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Sub-header prompt quick info */}
            <div className="bg-stone-50 border-b border-rose-50 px-4 py-2 text-left">
              <p className="text-[10px] text-stone-500 leading-relaxed">
                Tanya produk Glad2Glow, masalah jerawat, kulit ceramide, retinol, atau tips make up di sini!
              </p>
            </div>

            {/* Chat list screen */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-neutral-50/50">
              {chatMessages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[9px] font-mono text-zinc-400 mb-0.5">{msg.timestamp}</span>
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
                    <span>AI sedang memilih formula terbaik...</span>
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Predefined prompt questions to make chatbot easier to use */}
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

            {/* Chat submit layout */}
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

        {/* Circular float action button */}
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

      {/* AUTHENTICATION MODAL DIALOG (LOGIN/REGISTER) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white border border-rose-100 overflow-hidden shadow-2xl relative text-left">
            
            {/* Header info */}
            <div className="bg-rose-400 p-6 text-white text-center relative">
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-full bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="text-xl font-extrabold flex items-center justify-center">
                <Sparkles className="h-5 w-5 mr-1.5" />
                Portal Autentikasi Pengguna
              </h3>
              <p className="text-xs text-rose-50 mt-1">
                Gunakan email Anda untuk mengakses data tabler kulit personal.
              </p>

              {/* Mode togglers */}
              <div className="mt-4 flex rounded-xl bg-white/20 p-1 text-xs font-bold text-white">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 rounded-lg py-1.5 text-center transition-all ${
                    authMode === 'login' ? 'bg-white text-rose-600' : 'text-white'
                  }`}
                >
                  Masuk (Log In / Sign In)
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`flex-1 rounded-lg py-1.5 text-center transition-all ${
                    authMode === 'register' ? 'bg-white text-rose-600' : 'text-white'
                  }`}
                >
                  Daftar (Sign Up Baru)
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6">
              
              {/* LOGIN MODE */}
              {authMode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="text-xs text-stone-500 bg-rose-50 p-3 rounded-xl border border-rose-100">
                    💡 <strong>Demo Akses Admin Cepat:</strong> Gunakan email <strong>admin@gmail.com</strong> untuk masuk ke dashboard admin panel dan menambah produk ke Laravel DB!
                    <br />
                    Untuk demo member user biasa, gunakan <strong>user@gmail.com</strong>.
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700">Alamat Email *</label>
                    <input
                      type="email"
                      placeholder="contoh: user@gmail.com atau admin@gmail.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs text-stone-800 focus:outline-hidden focus:border-rose-400 focus:ring-1 focus:ring-rose-200"
                    />
                  </div>
                  <div>
  <label className="block text-xs font-bold text-stone-700">
    Password *
  </label>

  <input
    type="password"
    placeholder="Masukkan password"
    value={loginPassword}
    onChange={(e) => setLoginPassword(e.target.value)}
    required
    className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs text-stone-800 focus:outline-hidden focus:border-rose-400 focus:ring-1 focus:ring-rose-200"
  />
</div>
                  <button
                    type="submit"
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-sm"
                  >
                    Masuk Akun Sekarang
                  </button>
                </form>
              )}

              {/* REGISTER MODE */}
              {authMode === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-4 max-h-[450px] overflow-y-auto pr-2">
                  <div className="text-[11px] text-yellow-800 bg-yellow-50 p-3 rounded-xl border border-yellow-100">
                    Silakan isi data formulir Anda secara lengkap. Bagian jenis / warna kulit opsional, dapat diisi otomatis setelah pemindaian AI.
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-stone-700">Nama Lengkap *</label>
                      <input
                        type="text"
                        placeholder="Masukkan nama lengkap Anda..."
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        required
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700">Surel Aktif (Email) *</label>
                      <input
                        type="email"
                        placeholder="nama@gmail.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        required
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                      />
                    </div>
                      <input
                        type="password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full rounded-xl border p-3"
                      />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-stone-700">Jenis Kelamin *</label>
                        <select
                          value={regGender}
                          onChange={(e: any) => setRegGender(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-2"
                        >
                          <option value="Perempuan">Perempuan (Woman)</option>
                          <option value="Laki-laki">Laki-laki (Man)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-stone-700">Umur (Tahun) *</label>
                        <input
                          type="number"
                          value={regAge}
                          onChange={(e) => setRegAge(Number(e.target.value))}
                          required
                          min={5}
                          max={100}
                          className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-2"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-stone-700">Tipe Kulit (Opsional)</label>
                        <select
                          value={regSkinType}
                          onChange={(e) => setRegSkinType(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-gray-200 px-2 py-2"
                        >
                          <option value="">Belum Tahu / Scan AI</option>
                          <option value="normal">Normal</option>
                          <option value="oily">Oily (Berminyak)</option>
                          <option value="dry">Dry (Kering)</option>
                          <option value="sensitive">Sensitif</option>
                          <option value="combination">Kombinasi</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-stone-700">Warna Kulit (Opsional)</label>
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
                      <label className="block font-bold text-stone-700">Alamat Pengiriman Lengkap (Opsional)</label>
                      <input
                        type="text"
                        placeholder="Alamat penagihan paket Shopee..."
                        value={regAddress}
                        onChange={(e) => setRegAddress(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-sm"
                  >
                    Datar Akun Baru
                  </button>
                </form>
              )}

            </div>
          </div>
        </div>
      )}

      {showScanLoginModal && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">

      <h2 className="text-2xl font-extrabold text-center text-gray-900">
        AI Scan Kulit
      </h2>

      <p className="mt-3 text-center text-sm text-gray-500">
        Untuk menggunakan fitur kamera wajah dan analisis AI,
        silakan masuk atau daftar terlebih dahulu.
      </p>

      <div className="grid grid-cols-2 gap-3 mt-6">

        <button
          onClick={() => {
            setShowScanLoginModal(false);
            setAuthMode('login');
            setShowAuthModal(true);
          }}
          className="rounded-xl bg-rose-500 py-3 text-sm font-bold text-white hover:bg-rose-600"
        >
          Masuk
        </button>

        <button
          onClick={() => {
            setShowScanLoginModal(false);
            setAuthMode('register');
            setShowAuthModal(true);
          }}
          className="rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
        >
          Daftar
        </button>

      </div>

      <button
        onClick={() => setShowScanLoginModal(false)}
        className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700"
      >
        Batal
      </button>

    </div>

  </div>
)}

      {/* FOOTER BAR BRAND */}
      <footer className="mt-20 border-t border-rose-100 bg-white py-10 text-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <div className="h-7 w-7 rounded-lg bg-rose-400 text-white flex items-center justify-center text-sm font-bold">
              ✨
            </div>
            <span className="font-extrabold text-base text-gray-900">Glad2Glow AI Cosmetics MVP</span>
          </div>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Aplikasi pembantu perawatan kulit orisinil Glad2Glow ditenagai kecerdasan buatan Gemini AI. Seluruh transaksi dialihkan dengan aman ke Shopee Official Store.
          </p>
          <div className="text-[10px] text-gray-300 font-mono tracking-wider">
            &copy; 2026 Glad2Know Indonesia SCBD • Dibuat Oleh Pengembang Berpengalaman Laravel PHP & NodeJS
          </div>
        </div>
      </footer>

      {/* Hidden real canvas for snapshots */}
      <canvas ref={canvasRef} className="hidden" />

    </div>
  );
}