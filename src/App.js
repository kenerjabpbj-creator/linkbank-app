import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  FolderPlus, 
  Copy, 
  ExternalLink, 
  Trash2, 
  Edit3, 
  Grid, 
  List, 
  Bookmark, 
  BookmarkCheck, 
  Share2, 
  Download, 
  Upload, 
  Eye, 
  Tag, 
  AlertCircle,
  TrendingUp,
  Folder,
  SlidersHorizontal,
  X,
  CheckCircle,
  HelpCircle,
  Star,
  Sun,
  Moon
} from 'lucide-react';

// Default Data untuk inisialisasi pertama kali
const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: 'Pekerjaan', color: '#3B82F6' },
  { id: 'cat-2', name: 'Belajar', color: '#10B981' },
  { id: 'cat-3', name: 'Hiburan', color: '#8B5CF6' },
  { id: 'cat-4', name: 'Sosial Media', color: '#EC4899' },
  { id: 'cat-5', name: 'Alat & Utility', color: '#F59E0B' }
];

const DEFAULT_LINKS = [
  {
    id: 'link-1',
    title: 'Google Drive Kerja',
    url: 'https://drive.google.com',
    description: 'Penyimpanan berkas project utama dan dokumen kolaborasi tim.',
    categoryId: 'cat-1',
    tags: ['dokumen', 'cloud', 'share'],
    priority: 'tinggi',
    clicks: 12,
    favorite: true,
    createdAt: '2026-06-20T10:00:00.000Z'
  },
  {
    id: 'link-2',
    title: 'Dicoding Indonesia',
    url: 'https://www.dicoding.com',
    description: 'Platform belajar programming online berbahasa Indonesia.',
    categoryId: 'cat-2',
    tags: ['coding', 'belajar', 'web'],
    priority: 'sedang',
    clicks: 8,
    favorite: false,
    createdAt: '2026-06-21T11:00:00.000Z'
  },
  {
    id: 'link-3',
    title: 'YouTube Music',
    url: 'https://music.youtube.com',
    description: 'Daftar putar lagu fokus kerja dan santai.',
    categoryId: 'cat-3',
    tags: ['musik', 'streaming', 'santai'],
    priority: 'rendah',
    clicks: 25,
    favorite: true,
    createdAt: '2026-06-22T09:30:00.000Z'
  },
  {
    id: 'link-4',
    title: 'Tailwind CSS Docs',
    url: 'https://tailwindcss.com/docs',
    description: 'Dokumentasi utility-first CSS framework untuk styling cepat.',
    categoryId: 'cat-5',
    tags: ['frontend', 'css', 'docs'],
    priority: 'tinggi',
    clicks: 19,
    favorite: true,
    createdAt: '2026-06-23T14:20:00.000Z'
  }
];

export default function App() {
  // --- States ---
  const [links, setLinks] = useState(() => {
    const saved = localStorage.getItem('linkbank_links');
    return saved ? JSON.parse(saved) : DEFAULT_LINKS;
  });

  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('linkbank_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  // State untuk Tema (false = Cerah/Light, true = Gelap/Dark)
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('linkbank_darkmode');
    return savedTheme ? JSON.parse(savedTheme) : false; // Default: Tema Cerah
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [sortBy, setSortBy] = useState('clicks'); // 'clicks' | 'newest' | 'alphabetical'
  
  // Modal states
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Form states untuk Link
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkDesc, setLinkDesc] = useState('');
  const [linkCat, setLinkCat] = useState('');
  const [linkPriority, setLinkPriority] = useState('sedang');
  const [linkTags, setLinkTags] = useState('');

  // Form states untuk Kategori Baru
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#3B82F6');

  // --- Sync to LocalStorage ---
  useEffect(() => {
    localStorage.setItem('linkbank_links', JSON.stringify(links));
  }, [links]);

  useEffect(() => {
    localStorage.setItem('linkbank_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('linkbank_darkmode', JSON.stringify(darkMode));
  }, [darkMode]);

  // --- Toast Notification Helper ---
  const showToast = (message, type = 'success') => {
    setToastMessage({ text: message, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // --- Actions ---
  const handleOpenAddLink = () => {
    setEditingLink(null);
    setLinkTitle('');
    setLinkUrl('');
    setLinkDesc('');
    setLinkCat(categories[0]?.id || '');
    setLinkPriority('sedang');
    setLinkTags('');
    setIsLinkModalOpen(true);
  };

  const handleOpenEditLink = (link) => {
    setEditingLink(link);
    setLinkTitle(link.title);
    setLinkUrl(link.url);
    setLinkDesc(link.description || '');
    setLinkCat(link.categoryId);
    setLinkPriority(link.priority || 'sedang');
    setLinkTags(link.tags ? link.tags.join(', ') : '');
    setIsLinkModalOpen(true);
  };

  const handleSaveLink = (e) => {
    e.preventDefault();
    if (!linkTitle.trim() || !linkUrl.trim()) {
      showToast('Judul dan URL tidak boleh kosong!', 'error');
      return;
    }

    // Format URL
    let formattedUrl = linkUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = 'https://' + formattedUrl;
    }

    // Proses Tags
    const processedTags = linkTags
      .split(',')
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag !== '');

    if (editingLink) {
      // Edit mode
      setLinks(prev => prev.map(item => {
        if (item.id === editingLink.id) {
          return {
            ...item,
            title: linkTitle.trim(),
            url: formattedUrl,
            description: linkDesc.trim(),
            categoryId: linkCat,
            priority: linkPriority,
            tags: processedTags
          };
        }
        return item;
      }));
      showToast('Link berhasil diperbarui!');
    } else {
      // Add mode
      const newLink = {
        id: 'link-' + Date.now(),
        title: linkTitle.trim(),
        url: formattedUrl,
        description: linkDesc.trim(),
        categoryId: linkCat,
        priority: linkPriority,
        tags: processedTags,
        clicks: 0,
        favorite: false,
        createdAt: new Date().toISOString()
      };
      setLinks(prev => [newLink, ...prev]);
      showToast('Link baru berhasil ditambahkan!');
    }

    setIsLinkModalOpen(false);
  };

  const handleDeleteLink = (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus link ini?')) {
      setLinks(prev => prev.filter(item => item.id !== id));
      showToast('Link berhasil dihapus.', 'info');
    }
  };

  const handleToggleFavorite = (id, e) => {
    e.stopPropagation();
    setLinks(prev => prev.map(item => {
      if (item.id === id) {
        const nextState = !item.favorite;
        showToast(nextState ? 'Ditambahkan ke favorit' : 'Dihapus dari favorit', 'success');
        return { ...item, favorite: nextState };
      }
      return item;
    }));
  };

  const handleTrackClick = (id, url) => {
    setLinks(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, clicks: item.clicks + 1 };
      }
      return item;
    }));
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = (url, e) => {
    e.stopPropagation();
    const el = document.createElement('textarea');
    el.value = url;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    showToast('Tautan disalin ke papan klip!', 'success');
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast('Nama kategori tidak boleh kosong!', 'error');
      return;
    }
    
    const isExist = categories.some(c => c.name.toLowerCase() === newCatName.trim().toLowerCase());
    if (isExist) {
      showToast('Kategori dengan nama tersebut sudah ada!', 'error');
      return;
    }

    const newCategory = {
      id: 'cat-' + Date.now(),
      name: newCatName.trim(),
      color: newCatColor
    };

    setCategories(prev => [...prev, newCategory]);
    setNewCatName('');
    showToast(`Kategori "${newCategory.name}" berhasil dibuat!`);
    setIsCategoryModalOpen(false);
  };

  const handleDeleteCategory = (catId, catName) => {
    const associatedLinks = links.filter(l => l.categoryId === catId);
    if (associatedLinks.length > 0) {
      if (!window.confirm(`Kategori "${catName}" memiliki ${associatedLinks.length} link di dalamnya. Menghapus kategori ini akan memindahkan link ke kategori tak berkategori. Lanjutkan?`)) {
        return;
      }
      setLinks(prev => prev.map(l => l.categoryId === catId ? { ...l, categoryId: '' } : l));
    } else {
      if (!window.confirm(`Hapus kategori "${catName}"?`)) return;
    }

    setCategories(prev => prev.filter(c => c.id !== catId));
    if (selectedCategory === catId) {
      setSelectedCategory('all');
    }
    showToast('Kategori berhasil dihapus.');
  };

  // --- Export / Import ---
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(
      JSON.stringify({ links, categories }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `linkbank_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Data berhasil diekspor!');
  };

  const handleImportData = (e) => {
    const fileReader = new FileReader();
    const file = e.target.files[0];
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsedData = JSON.parse(event.target.result);
        if (parsedData.links && parsedData.categories) {
          setLinks(parsedData.links);
          setCategories(parsedData.categories);
          showToast('Data berhasil diimpor & dipulihkan!');
        } else {
          showToast('Format berkas backup tidak valid!', 'error');
        }
      } catch (err) {
        showToast('Gagal membaca berkas JSON!', 'error');
      }
    };
    fileReader.readAsText(file);
    e.target.value = '';
  };

  // --- Filtering & Sorting Logic ---
  const filteredLinks = useMemo(() => {
    return links
      .filter(link => {
        const matchSearch = 
          link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          link.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (link.description && link.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (link.tags && link.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));

        const matchCategory = selectedCategory === 'all' || link.categoryId === selectedCategory;
        const matchPriority = selectedPriority === 'all' || link.priority === selectedPriority;
        const matchFav = !onlyFavorites || link.favorite;

        return matchSearch && matchCategory && matchPriority && matchFav;
      })
      .sort((a, b) => {
        if (sortBy === 'clicks') {
          return b.clicks - a.clicks;
        }
        if (sortBy === 'newest') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
        if (sortBy === 'alphabetical') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [links, searchQuery, selectedCategory, selectedPriority, onlyFavorites, sortBy]);

  // --- Statistics ---
  const stats = useMemo(() => {
    const total = links.length;
    const favs = links.filter(l => l.favorite).length;
    const totalClicks = links.reduce((sum, l) => sum + (l.clicks || 0), 0);
    const topClicked = [...links].sort((a, b) => b.clicks - a.clicks)[0];
    
    return {
      total,
      favs,
      totalClicks,
      topClicked: topClicked && topClicked.clicks > 0 ? topClicked.title : '-'
    };
  }, [links]);

  return (
    <div className={`min-h-screen font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300 ${
      darkMode 
        ? 'bg-slate-900 text-slate-100' 
        : 'bg-slate-50 text-slate-850'
    }`}>
      
      {/* Header Utama */}
      <header className={`border-b sticky top-0 z-10 px-4 py-4 md:px-8 transition-colors duration-300 backdrop-blur ${
        darkMode 
          ? 'border-slate-800 bg-slate-900/90' 
          : 'border-slate-200 bg-white/90'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Identitas */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2.5 rounded-2xl shadow-lg shadow-indigo-500/20">
              <BookmarkCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className={`text-xl md:text-2xl font-bold transition-colors ${
                darkMode ? 'text-white' : 'text-slate-900'
              }`}>
                LinkBank Master
              </h1>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Pusat Manajer Tautan & Aplikasi Web Terintegrasi
              </p>
            </div>
          </div>

          {/* Tombol Utama & Pengatur Tema */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Tombol Toggle Tema Cerah/Gelap */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-xl transition-all flex items-center justify-center border ${
                darkMode 
                  ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-amber-400' 
                  : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
              }`}
              title={darkMode ? "Ganti ke Tema Cerah" : "Ganti ke Tema Gelap"}
            >
              {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            <button 
              onClick={handleOpenAddLink}
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl transition duration-200 shadow-md shadow-indigo-500/10 text-sm"
            >
              <Plus className="h-4 w-4" /> Tambah Link
            </button>
            <button 
              onClick={() => setIsCategoryModalOpen(true)}
              className={`inline-flex items-center justify-center gap-2 font-medium px-4 py-2.5 rounded-xl transition duration-200 text-sm border ${
                darkMode 
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' 
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <FolderPlus className="h-4 w-4" /> Kategori
            </button>
            
            <div className="relative group">
              <button 
                className={`p-2.5 rounded-xl transition border ${
                  darkMode 
                    ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' 
                    : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                }`}
                title="Cadangkan / Pulihkan Data"
              >
                <SlidersHorizontal className="h-4.5 w-4.5" />
              </button>
              <div className={`absolute right-0 mt-2 w-48 border rounded-xl shadow-xl py-1 hidden group-hover:block hover:block z-20 ${
                darkMode 
                  ? 'bg-slate-800 border-slate-700' 
                  : 'bg-white border-slate-200'
              }`}>
                <button
                  onClick={handleExportData}
                  className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 transition ${
                    darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Download className="h-3.5 w-3.5 text-indigo-500" /> Ekspor File JSON
                </button>
                <label className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 cursor-pointer transition ${
                  darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-50 text-slate-700'
                }`}>
                  <Upload className="h-3.5 w-3.5 text-emerald-500" /> Impor File JSON
                  <input 
                    type="file" 
                    accept=".json" 
                    onChange={handleImportData} 
                    className="hidden" 
                  />
                </label>
              </div>
            </div>
          </div>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 md:px-8 space-y-6">

        {/* --- PANEL STATISTIK --- */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`border p-4 rounded-2xl flex items-center gap-4 transition-colors ${
            darkMode ? 'bg-slate-800/30 border-slate-800/60' : 'bg-white border-slate-200'
          }`}>
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl hidden sm:block">
              <Bookmark className="h-6 w-6" />
            </div>
            <div>
              <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Total Link</p>
              <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-white' : 'text-slate-800'}`}>{stats.total}</p>
            </div>
          </div>
          
          <div className={`border p-4 rounded-2xl flex items-center gap-4 transition-colors ${
            darkMode ? 'bg-slate-800/30 border-slate-800/60' : 'bg-white border-slate-200'
          }`}>
            <div className="p-3 bg-amber-550/10 text-amber-500 rounded-xl hidden sm:block">
              <Star className="h-6 w-6 fill-amber-550/10" />
            </div>
            <div>
              <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Favorit</p>
              <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-white' : 'text-slate-800'}`}>{stats.favs}</p>
            </div>
          </div>

          <div className={`border p-4 rounded-2xl flex items-center gap-4 transition-colors ${
            darkMode ? 'bg-slate-800/30 border-slate-800/60' : 'bg-white border-slate-200'
          }`}>
            <div className="p-3 bg-emerald-500/10 text-emerald-550 rounded-xl hidden sm:block">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Kunjungan</p>
              <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-white' : 'text-slate-800'}`}>{stats.totalClicks}</p>
            </div>
          </div>

          <div className={`border p-4 rounded-2xl flex items-center gap-4 transition-colors ${
            darkMode ? 'bg-slate-800/30 border-slate-800/60' : 'bg-white border-slate-200'
          }`}>
            <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl hidden sm:block">
              <Eye className="h-6 w-6" />
            </div>
            <div className="truncate w-full">
              <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Terpopuler</p>
              <p className={`text-lg font-bold mt-1 truncate pr-2 ${darkMode ? 'text-white' : 'text-slate-800'}`} title={stats.topClicked}>
                {stats.topClicked}
              </p>
            </div>
          </div>
        </section>

        {/* --- SISTEM FILTER & SEARCH --- */}
        <section className={`border p-4 md:p-5 rounded-2xl space-y-4 transition-colors ${
          darkMode ? 'bg-slate-800/40 border-slate-800/60' : 'bg-white border-slate-200'
        }`}>
          
          {/* Kolom Pencarian Utama */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Search className={`h-5 w-5 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`} />
            </span>
            <input 
              type="text" 
              placeholder="Cari tautan berdasarkan nama, tag, atau deskripsi..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm transition outline-none ${
                darkMode 
                  ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500' 
                  : 'bg-slate-50 border-slate-250 text-slate-900 placeholder-slate-400'
              }`}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Baris Filter */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-1">
            
            {/* Filter Group */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Filter Kategori */}
              <div className="flex items-center gap-1.5">
                <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} hidden sm:inline`}>Kategori:</span>
                <select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={`border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-500 ${
                    darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="all">Semua Kategori</option>
                  <option value="">Tanpa Kategori</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Filter Prioritas */}
              <div className="flex items-center gap-1.5">
                <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} hidden sm:inline`}>Prioritas:</span>
                <select 
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  className={`border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-500 ${
                    darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="all">Semua Prioritas</option>
                  <option value="tinggi">Tinggi ⭐⭐⭐</option>
                  <option value="sedang">Sedang ⭐⭐</option>
                  <option value="rendah">Rendah ⭐</option>
                </select>
              </div>

              {/* Urutan */}
              <div className="flex items-center gap-1.5">
                <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} hidden sm:inline`}>Urutkan:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-500 ${
                    darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="clicks">Paling Sering Diklik</option>
                  <option value="newest">Baru Ditambahkan</option>
                  <option value="alphabetical">Nama A - Z</option>
                </select>
              </div>

              {/* Checkbox Favorit */}
              <label className={`inline-flex items-center gap-2 cursor-pointer select-none text-xs border px-2.5 py-1.5 rounded-lg transition ${
                darkMode 
                  ? 'bg-slate-900 border-slate-700 text-slate-350 hover:border-slate-600' 
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}>
                <input 
                  type="checkbox" 
                  checked={onlyFavorites} 
                  onChange={() => setOnlyFavorites(!onlyFavorites)}
                  className="rounded text-indigo-600 focus:ring-0 focus:ring-offset-0 h-3.5 w-3.5 cursor-pointer"
                />
                <span>Hanya Favorit</span>
              </label>

            </div>

            {/* Mode Layout Grid/List */}
            <div className={`flex items-center gap-1.5 self-end xl:self-auto border-t xl:border-0 pt-3 xl:pt-0 ${
              darkMode ? 'border-slate-700/60' : 'border-slate-200'
            }`}>
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Tampilan:</span>
              <div className={`p-0.5 rounded-lg border flex ${
                darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'
              }`}>
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                  title="Grid View"
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                  title="List View"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* --- CHIPS KATEGORI (KLIK UNTUK FILTER CEPAT) --- */}
        <section className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          <button 
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
              selectedCategory === 'all' 
                ? 'bg-indigo-600 text-white border-indigo-500' 
                : darkMode 
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-transparent' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            Semua ({links.length})
          </button>
          
          {categories.map(c => {
            const count = links.filter(l => l.categoryId === c.id).length;
            const isSelected = selectedCategory === c.id;
            return (
              <button 
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 border ${
                  isSelected 
                    ? 'text-white border-white' 
                    : darkMode 
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-transparent' 
                      : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
                style={{
                  backgroundColor: isSelected ? c.color : undefined,
                  borderColor: isSelected ? 'white' : undefined
                }}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: isSelected ? 'white' : c.color }} />
                {c.name} ({count})
              </button>
            );
          })}

          {/* Kategori Tak Terkategori */}
          {(() => {
            const uncategorizedCount = links.filter(l => !l.categoryId).length;
            if (uncategorizedCount > 0) {
              const isSelected = selectedCategory === '';
              return (
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
                    isSelected 
                      ? 'bg-slate-600 text-white border-slate-500' 
                      : darkMode 
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-transparent' 
                        : 'bg-white hover:bg-slate-100 text-slate-550 border-slate-200'
                  }`}
                >
                  Tanpa Kategori ({uncategorizedCount})
                </button>
              );
            }
            return null;
          })()}
        </section>

        {/* --- DAFTAR TAUTAN --- */}
        {filteredLinks.length === 0 ? (
          <div className={`border border-dashed rounded-2xl py-16 px-4 text-center transition-colors ${
            darkMode ? 'bg-slate-800/10 border-slate-800' : 'bg-slate-50 border-slate-300'
          }`}>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              darkMode ? 'bg-slate-800' : 'bg-slate-100'
            }`}>
              <Search className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className={`text-lg font-semibold ${darkMode ? 'text-slate-300' : 'text-slate-750'}`}>Tautan tidak ditemukan</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Tidak ada link yang sesuai dengan kata kunci pencarian atau filter yang Anda terapkan. Coba ubah filter atau tambah tautan baru.
            </p>
            <button 
              onClick={handleOpenAddLink}
              className="mt-6 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition"
            >
              <Plus className="h-4 w-4" /> Tambah Link Baru
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          
          /* --- TAMPILAN GRID --- */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredLinks.map(link => {
              const catInfo = categories.find(c => c.id === link.categoryId);
              return (
                <div 
                  key={link.id} 
                  className={`group border rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${
                    darkMode 
                      ? 'bg-slate-800/30 hover:bg-slate-800/60 border-slate-800/80 hover:border-slate-700' 
                      : 'bg-white hover:bg-white border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div>
                    {/* Header Card */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      {/* Label Kategori */}
                      {catInfo ? (
                        <span 
                          className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-white"
                          style={{ backgroundColor: `${catInfo.color}dd` }}
                        >
                          {catInfo.name}
                        </span>
                      ) : (
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                          darkMode ? 'text-slate-400 bg-slate-700' : 'text-slate-600 bg-slate-100'
                        }`}>
                          Lainnya
                        </span>
                      )}

                      {/* Baris Prioritas & Aksi */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">
                          {link.priority === 'tinggi' ? '🔥 Tinggi' : link.priority === 'sedang' ? '⚡ Sedang' : '🌱 Rendah'}
                        </span>
                        <button 
                          onClick={(e) => handleToggleFavorite(link.id, e)}
                          className="p-1 text-slate-400 hover:text-amber-500 rounded transition"
                          title="Suka / Favoritkan"
                        >
                          <Star className={`h-4 w-4 ${link.favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Judul & Klik Event */}
                    <h3 
                      onClick={() => handleTrackClick(link.id, link.url)}
                      className={`text-base font-bold group-hover:text-indigo-500 transition cursor-pointer flex items-center gap-1.5 leading-snug line-clamp-1 ${
                        darkMode ? 'text-slate-100' : 'text-slate-900'
                      }`}
                    >
                      {link.title}
                      <ExternalLink className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 text-indigo-500" />
                    </h3>

                    {/* Link URL Murni */}
                    <p className="text-xs text-slate-500 mt-1 truncate hover:underline cursor-pointer" onClick={() => handleTrackClick(link.id, link.url)}>
                      {link.url.replace(/^https?:\/\/(www\.)?/, '')}
                    </p>

                    {/* Deskripsi */}
                    {link.description ? (
                      <p className={`text-xs mt-3 line-clamp-2 leading-relaxed ${
                        darkMode ? 'text-slate-400' : 'text-slate-600'
                      }`}>
                        {link.description}
                      </p>
                    ) : (
                      <p className="text-slate-400 text-xs mt-3 italic opacity-60">Tidak ada deskripsi.</p>
                    )}

                    {/* Tags */}
                    {link.tags && link.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {link.tags.map((tag, idx) => (
                          <span 
                            key={idx} 
                            onClick={(e) => { e.stopPropagation(); setSearchQuery(tag); }}
                            className={`text-[10px] px-2 py-0.5 rounded-md cursor-pointer transition flex items-center gap-1 border ${
                              darkMode 
                                ? 'bg-slate-900 hover:bg-slate-950 text-slate-400 hover:text-indigo-300 border-slate-800' 
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-indigo-600 border-slate-200/60'
                            }`}
                          >
                            <Tag className="h-2.5 w-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer Card */}
                  <div className={`flex items-center justify-between border-t mt-5 pt-4 ${
                    darkMode ? 'border-slate-800/60' : 'border-slate-100'
                  }`}>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {link.clicks || 0} Klik
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={(e) => handleCopyLink(link.url, e)}
                        className={`p-1.5 rounded-lg transition ${
                          darkMode ? 'bg-slate-900 hover:bg-indigo-500/10 text-slate-400' : 'bg-slate-100 hover:bg-indigo-50 text-slate-600'
                        }`}
                        title="Salin Tautan"
                      >
                        <Copy className="h-3.5 w-3.5 text-indigo-500" />
                      </button>
                      <button 
                        onClick={() => handleOpenEditLink(link)}
                        className={`p-1.5 rounded-lg transition ${
                          darkMode ? 'bg-slate-900 hover:bg-slate-700 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                        title="Ubah Link"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteLink(link.id)}
                        className={`p-1.5 rounded-lg transition ${
                          darkMode ? 'bg-slate-900 hover:bg-red-500/10 text-slate-400 hover:text-red-400' : 'bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-500'
                        }`}
                        title="Hapus Link"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          
          /* --- TAMPILAN LIST --- */
          <div className={`border rounded-2xl overflow-hidden divide-y transition-colors ${
            darkMode ? 'bg-slate-800/30 border-slate-800/60 divide-slate-800' : 'bg-white border-slate-200 divide-slate-100'
          }`}>
            {filteredLinks.map(link => {
              const catInfo = categories.find(c => c.id === link.categoryId);
              return (
                <div 
                  key={link.id} 
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition group ${
                    darkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/80'
                  }`}
                >
                  <div className="flex-1 min-w-0 flex items-start gap-3">
                    <button 
                      onClick={(e) => handleToggleFavorite(link.id, e)}
                      className="mt-1 text-slate-400 hover:text-amber-500 flex-shrink-0 transition"
                    >
                      <Star className={`h-4.5 w-4.5 ${link.favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                    
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 
                          onClick={() => handleTrackClick(link.id, link.url)}
                          className={`text-sm font-bold group-hover:text-indigo-500 cursor-pointer hover:underline flex items-center gap-1 ${
                            darkMode ? 'text-slate-100' : 'text-slate-900'
                          }`}
                        >
                          {link.title}
                          <ExternalLink className="h-3 w-3 inline text-slate-400 group-hover:text-indigo-500 transition" />
                        </h3>

                        {catInfo ? (
                          <span 
                            className="px-2 py-0.5 rounded text-[9px] font-bold uppercase text-white"
                            style={{ backgroundColor: catInfo.color }}
                          >
                            {catInfo.name}
                          </span>
                        ) : (
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                            darkMode ? 'text-slate-400 bg-slate-700' : 'text-slate-600 bg-slate-100'
                          }`}>
                            Lainnya
                          </span>
                        )}

                        <span className={`text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded ${
                          link.priority === 'tinggi' ? 'bg-red-500/10 text-red-550' : link.priority === 'sedang' ? 'bg-amber-500/10 text-amber-600' : 'bg-slate-500/10 text-slate-500'
                        }`}>
                          {link.priority}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 truncate mt-0.5 pr-4">
                        {link.url}
                      </p>

                      {link.description && (
                        <p className={`text-xs mt-1 line-clamp-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{link.description}</p>
                      )}
                    </div>
                  </div>

                  <div className={`flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 ${
                    darkMode ? 'border-slate-800' : 'border-slate-100'
                  }`}>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 sm:mr-4">
                      <Eye className="h-3 w-3" />
                      {link.clicks || 0} klik
                    </span>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => handleCopyLink(link.url, e)}
                        className={`p-2 rounded-lg transition ${
                          darkMode ? 'bg-slate-900 hover:bg-indigo-550/15 text-slate-400' : 'bg-slate-100 hover:bg-indigo-50 text-slate-600'
                        }`}
                        title="Salin Tautan"
                      >
                        <Copy className="h-3.5 w-3.5 text-indigo-550" />
                      </button>
                      <button 
                        onClick={() => handleOpenEditLink(link)}
                        className={`p-2 rounded-lg transition ${
                          darkMode ? 'bg-slate-900 hover:bg-slate-700 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteLink(link.id)}
                        className={`p-2 rounded-lg transition ${
                          darkMode ? 'bg-slate-900 hover:bg-red-500/15 text-slate-400' : 'bg-slate-100 hover:bg-red-50 text-slate-600'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* --- FOOTER --- */}
      <footer className={`border-t mt-16 py-8 px-4 text-center transition-colors ${
        darkMode ? 'border-slate-800/80 bg-slate-900/60' : 'border-slate-200 bg-white'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 LinkBank Master. Semua data disimpan secara lokal pada browser Anda.</p>
          <div className="flex gap-4">
            <a href="https://github.com" target="_blank" className="hover:text-indigo-500 transition">Github</a>
            <span className="text-slate-300">|</span>
            <a href="https://google.com" target="_blank" className="hover:text-indigo-500 transition">Bantuan</a>
          </div>
        </div>
      </footer>

      {/* --- MODAL TAMBAH/EDIT LINK --- */}
      {isLinkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className={`border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-150 ${
            darkMode ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-200'
          }`}>
            <div className={`flex items-center justify-between px-6 py-4 border-b ${
              darkMode ? 'border-slate-800' : 'border-slate-100'
            }`}>
              <h3 className={`text-base font-bold flex items-center gap-2 ${darkMode ? 'text-slate-100' : 'text-slate-850'}`}>
                <Bookmark className="h-4.5 w-4.5 text-indigo-500" />
                {editingLink ? 'Sunting Tautan' : 'Tambah Tautan Baru'}
              </h3>
              <button 
                onClick={() => setIsLinkModalOpen(false)}
                className={`transition p-1.5 rounded-lg ${
                  darkMode ? 'text-slate-400 hover:text-slate-250 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSaveLink} className="p-6 space-y-4">
              
              {/* Judul Link */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Judul Tautan *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: GitHub Repository, Figma Desain..."
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  className={`w-full border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-sm outline-none transition ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              {/* URL */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Alamat URL Tautan (Link) *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: github.com atau https://my-portfolio.com"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  className={`w-full border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-sm outline-none transition ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              {/* Kategori & Prioritas */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Kategori</label>
                  <select 
                    value={linkCat}
                    onChange={(e) => setLinkCat(e.target.value)}
                    className={`w-full border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 text-sm outline-none transition ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <option value="">Tanpa Kategori</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Prioritas Utama</label>
                  <select 
                    value={linkPriority}
                    onChange={(e) => setLinkPriority(e.target.value)}
                    className={`w-full border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 text-sm outline-none transition ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <option value="tinggi">Tinggi ⭐⭐⭐</option>
                    <option value="sedang">Sedang ⭐⭐</option>
                    <option value="rendah">Rendah ⭐</option>
                  </select>
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Deskripsi Ringkas (Opsional)</label>
                <textarea 
                  rows={2}
                  placeholder="Tulis ringkasan singkat untuk mengingatkan Anda isi link ini..."
                  value={linkDesc}
                  onChange={(e) => setLinkDesc(e.target.value)}
                  className={`w-full border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm outline-none transition resize-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              {/* Tags */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Tagar / Label (Pisahkan dengan koma)</label>
                <input 
                  type="text" 
                  placeholder="Contoh: portfolio, inspirasi, js, react"
                  value={linkTags}
                  onChange={(e) => setLinkTags(e.target.value)}
                  className={`w-full border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-sm outline-none transition ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
                <p className="text-[10px] text-slate-500 mt-1">Gunakan kata kunci pencarian yang relevan agar mempermudah pencarian.</p>
              </div>

              {/* Tombol Simpan */}
              <div className={`flex items-center justify-end gap-3 pt-4 border-t ${
                darkMode ? 'border-slate-800' : 'border-slate-100'
              }`}>
                <button 
                  type="button"
                  onClick={() => setIsLinkModalOpen(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
                    darkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-550 hover:text-slate-800'
                  }`}
                >
                  Batalkan
                </button>
                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2 rounded-xl transition text-xs"
                >
                  {editingLink ? 'Simpan Perubahan' : 'Buat Tautan'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* --- MODAL PENGATURAN KATEGORI --- */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className={`border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden transform transition-all ${
            darkMode ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-200'
          }`}>
            
            <div className={`flex items-center justify-between px-6 py-4 border-b ${
              darkMode ? 'border-slate-800' : 'border-slate-100'
            }`}>
              <h3 className={`text-sm font-bold flex items-center gap-2 ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                <Folder className="h-4 w-4 text-emerald-500" />
                Manajemen Kategori
              </h3>
              <button 
                onClick={() => setIsCategoryModalOpen(false)}
                className={`transition p-1 ${
                  darkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Form Tambah Kategori */}
              <form onSubmit={handleAddCategory} className={`space-y-3 pb-6 border-b ${
                darkMode ? 'border-slate-800/80' : 'border-slate-100'
              }`}>
                <p className={`text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Tambah Kategori Baru</p>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Nama Kategori"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className={`flex-1 border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-xs outline-none transition ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <input 
                    type="color" 
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className={`w-10 h-10 border rounded-xl cursor-pointer p-1 ${
                      darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                    title="Pilih Warna"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 rounded-xl text-xs transition flex items-center justify-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Kategori
                </button>
              </form>

              {/* Daftar Kategori Saat Ini */}
              <div className="space-y-2.5">
                <p className={`text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Kategori Saat Ini ({categories.length})</p>
                
                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                  {categories.map(cat => {
                    const count = links.filter(l => l.categoryId === cat.id).length;
                    return (
                      <div 
                        key={cat.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                          darkMode 
                            ? 'bg-slate-950/45 border-slate-850 hover:border-slate-800' 
                            : 'bg-slate-50 border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                          <span className={`text-xs font-medium ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{cat.name}</span>
                          <span className="text-[10px] text-slate-500">({count} link)</span>
                        </div>
                        <button 
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className={`p-1 transition ${darkMode ? 'text-slate-500 hover:text-red-400' : 'text-slate-400 hover:text-red-650'}`}
                          title="Hapus Kategori"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* --- NOTIFIKASI TOAST --- */}
      {toastMessage && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border text-xs shadow-2xl animate-in slide-in-from-bottom-5 ${
          darkMode ? 'bg-slate-800 border-slate-700 text-slate-250' : 'bg-white border-slate-150 text-slate-800'
        }`}>
          {toastMessage.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-red-500" />
          ) : (
            <CheckCircle className="h-4 w-4 text-emerald-500" />
          )}
          <span className="font-semibold">{toastMessage.text}</span>
        </div>
      )}

    </div>
  );
}