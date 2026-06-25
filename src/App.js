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
  Star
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
    // Menggunakan fallback execCommand untuk mengantisipasi batasan iframe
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
      // Pindahkan ke kategori lain atau kosongkan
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
    // Reset file input
    e.target.value = '';
  };

  // --- Filtering & Sorting Logic ---
  const filteredLinks = useMemo(() => {
    return links
      .filter(link => {
        // Search query filter (title, url, tags, desc)
        const matchSearch = 
          link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          link.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (link.description && link.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (link.tags && link.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));

        // Category filter
        const matchCategory = selectedCategory === 'all' || link.categoryId === selectedCategory;

        // Priority filter
        const matchPriority = selectedPriority === 'all' || link.priority === selectedPriority;

        // Favorite filter
        const matchFav = !onlyFavorites || link.favorite;

        return matchSearch && matchCategory && matchPriority && matchFav;
      })
      .sort((a, b) => {
        if (sortBy === 'clicks') {
          return b.clicks - a.clicks; // Paling banyak diklik dahulu
        }
        if (sortBy === 'newest') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0); // Terbaru dahulu
        }
        if (sortBy === 'alphabetical') {
          return a.title.localeCompare(b.title); // Sesuai abjad A-Z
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
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Header Utama */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Identitas */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2.5 rounded-2xl shadow-lg shadow-indigo-500/20">
              <BookmarkCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                LinkBank Master
              </h1>
              <p className="text-xs text-slate-400">Pusat Manajer Tautan & Aplikasi Web Terintegrasi</p>
            </div>
          </div>

          {/* Tombol Utama */}
          <div className="flex flex-wrap items-center gap-2">
            <button 
              onClick={handleOpenAddLink}
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl transition duration-200 shadow-md shadow-indigo-500/10 text-sm"
            >
              <Plus className="h-4 w-4" /> Tambah Link
            </button>
            <button 
              onClick={() => setIsCategoryModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4 py-2.5 rounded-xl transition duration-200 text-sm"
            >
              <FolderPlus className="h-4 w-4" /> Kategori
            </button>
            
            <div className="relative group">
              <button 
                className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 transition"
                title="Cadangkan / Pulihkan Data"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-750 rounded-xl shadow-xl py-1 hidden group-hover:block hover:block z-20">
                <button
                  onClick={handleExportData}
                  className="w-full text-left px-4 py-2 text-xs hover:bg-slate-700 flex items-center gap-2 text-slate-300"
                >
                  <Download className="h-3.5 w-3.5 text-indigo-400" /> Ekspor File JSON
                </button>
                <label className="w-full text-left px-4 py-2 text-xs hover:bg-slate-700 flex items-center gap-2 text-slate-300 cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-emerald-400" /> Impor File JSON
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
          <div className="bg-slate-800/40 border border-slate-850 p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl hidden sm:block">
              <Bookmark className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Link</p>
              <p className="text-2xl font-bold mt-1 text-slate-100">{stats.total}</p>
            </div>
          </div>
          
          <div className="bg-slate-800/40 border border-slate-850 p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl hidden sm:block">
              <Star className="h-6 w-6 fill-amber-500/20" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Favorit</p>
              <p className="text-2xl font-bold mt-1 text-slate-100">{stats.favs}</p>
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-850 p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl hidden sm:block">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Kunjungan</p>
              <p className="text-2xl font-bold mt-1 text-slate-100">{stats.totalClicks}</p>
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-850 p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl hidden sm:block">
              <Eye className="h-6 w-6" />
            </div>
            <div className="truncate w-full">
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Terpopuler</p>
              <p className="text-lg font-bold mt-1 text-slate-100 truncate pr-2" title={stats.topClicked}>
                {stats.topClicked}
              </p>
            </div>
          </div>
        </section>

        {/* --- SISTEM FILTER & SEARCH --- */}
        <section className="bg-slate-800/60 border border-slate-850 p-4 md:p-5 rounded-2xl space-y-4">
          
          {/* Kolom Pencarian Utama */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Search className="h-5 w-5 text-slate-450" />
            </span>
            <input 
              type="text" 
              placeholder="Cari tautan berdasarkan nama, tag, atau deskripsi..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-750 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 transition outline-none"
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
                <span className="text-xs text-slate-400 hidden sm:inline">Kategori:</span>
                <select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-900 border border-slate-750 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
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
                <span className="text-xs text-slate-400 hidden sm:inline">Prioritas:</span>
                <select 
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  className="bg-slate-900 border border-slate-750 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">Semua Prioritas</option>
                  <option value="tinggi">Tinggi ⭐⭐⭐</option>
                  <option value="sedang">Sedang ⭐⭐</option>
                  <option value="rendah">Rendah ⭐</option>
                </select>
              </div>

              {/* Urutan */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-400 hidden sm:inline">Urutkan:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-900 border border-slate-750 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="clicks">Paling Sering Diklik</option>
                  <option value="newest">Baru Ditambahkan</option>
                  <option value="alphabetical">Nama A - Z</option>
                </select>
              </div>

              {/* Checkbox Favorit */}
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs bg-slate-900 border border-slate-750 px-2.5 py-1.5 rounded-lg text-slate-300 hover:border-slate-650 transition">
                <input 
                  type="checkbox" 
                  checked={onlyFavorites} 
                  onChange={() => setOnlyFavorites(!onlyFavorites)}
                  className="rounded text-indigo-600 bg-slate-950 border-slate-700 focus:ring-0 focus:ring-offset-0 h-3.5 w-3.5 cursor-pointer"
                />
                <span>Hanya Favorit</span>
              </label>

            </div>

            {/* Mode Layout Grid/List */}
            <div className="flex items-center gap-1.5 self-end xl:self-auto border-t border-slate-750/50 xl:border-0 pt-3 xl:pt-0">
              <span className="text-xs text-slate-400">Tampilan:</span>
              <div className="bg-slate-900 p-0.5 rounded-lg border border-slate-750 flex">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  title="Grid View"
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  title="List View"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* --- CHIPS KATEGORI (KLIK UNTUK FILTER CEPAT) --- */}
        <section className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800">
          <button 
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === 'all' 
                ? 'bg-indigo-600 text-white border border-indigo-500' 
                : 'bg-slate-800 text-slate-300 border border-transparent hover:bg-slate-755'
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
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                  isSelected 
                    ? 'text-white border' 
                    : 'bg-slate-800 text-slate-300 border border-transparent hover:bg-slate-755'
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
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                    isSelected 
                      ? 'bg-slate-600 text-white border border-slate-500' 
                      : 'bg-slate-800 text-slate-400 border border-transparent hover:bg-slate-755'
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
          <div className="bg-slate-800/20 border border-dashed border-slate-800 rounded-2xl py-16 px-4 text-center">
            <div className="bg-slate-800/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-300">Tautan tidak ditemukan</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Tidak ada link yang sesuai dengan kata kunci pencarian atau filter yang Anda terapkan. Coba ubah filter atau tambah tautan baru.
            </p>
            <button 
              onClick={handleOpenAddLink}
              className="mt-6 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-750 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition"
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
                  className="group bg-slate-800/40 hover:bg-slate-800 border border-slate-850 hover:border-slate-750 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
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
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-700">
                          Lainnya
                        </span>
                      )}

                      {/* Baris Prioritas & Aksi */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] uppercase font-bold text-slate-500 mr-1">
                          {link.priority === 'tinggi' ? '⭐ Tinggi' : link.priority === 'sedang' ? '⭐⭐ Sedang' : '⭐ Rendah'}
                        </span>
                        <button 
                          onClick={(e) => handleToggleFavorite(link.id, e)}
                          className="p-1 text-slate-500 hover:text-amber-500 rounded transition"
                          title="Suka / Favoritkan"
                        >
                          <Star className={`h-4 w-4 ${link.favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Judul & Klik Event */}
                    <h3 
                      onClick={() => handleTrackClick(link.id, link.url)}
                      className="text-base font-semibold text-slate-100 group-hover:text-indigo-400 transition cursor-pointer flex items-center gap-1.5 leading-snug line-clamp-1"
                    >
                      {link.title}
                      <ExternalLink className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 text-indigo-400" />
                    </h3>

                    {/* Link URL Murni */}
                    <p className="text-xs text-slate-500 mt-1 truncate hover:underline cursor-pointer" onClick={() => handleTrackClick(link.id, link.url)}>
                      {link.url.replace(/^https?:\/\/(www\.)?/, '')}
                    </p>

                    {/* Deskripsi */}
                    {link.description ? (
                      <p className="text-slate-400 text-xs mt-3 line-clamp-2 leading-relaxed">
                        {link.description}
                      </p>
                    ) : (
                      <p className="text-slate-600 text-xs mt-3 italic">Tidak ada deskripsi.</p>
                    )}

                    {/* Tags */}
                    {link.tags && link.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {link.tags.map((tag, idx) => (
                          <span 
                            key={idx} 
                            onClick={(e) => { e.stopPropagation(); setSearchQuery(tag); }}
                            className="bg-slate-900 hover:bg-slate-950 text-slate-400 hover:text-indigo-300 text-[10px] px-2 py-0.5 rounded-md cursor-pointer transition flex items-center gap-1 border border-slate-800"
                          >
                            <Tag className="h-2.5 w-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer Card */}
                  <div className="flex items-center justify-between border-t border-slate-850 mt-5 pt-4">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {link.clicks || 0} Klik
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={(e) => handleCopyLink(link.url, e)}
                        className="p-1.5 bg-slate-900 hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-400 rounded-lg transition"
                        title="Salin Tautan"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleOpenEditLink(link)}
                        className="p-1.5 bg-slate-900 hover:bg-slate-700 text-slate-400 hover:text-blue-400 rounded-lg transition"
                        title="Ubah Link"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteLink(link.id)}
                        className="p-1.5 bg-slate-900 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-lg transition"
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
          <div className="bg-slate-800/40 border border-slate-850 rounded-2xl overflow-hidden divide-y divide-slate-850">
            {filteredLinks.map(link => {
              const catInfo = categories.find(c => c.id === link.categoryId);
              return (
                <div 
                  key={link.id} 
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/60 transition group"
                >
                  <div className="flex-1 min-w-0 flex items-start gap-3">
                    <button 
                      onClick={(e) => handleToggleFavorite(link.id, e)}
                      className="mt-1 text-slate-500 hover:text-amber-550 flex-shrink-0 transition"
                    >
                      <Star className={`h-4.5 w-4.5 ${link.favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                    
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 
                          onClick={() => handleTrackClick(link.id, link.url)}
                          className="text-sm font-semibold text-slate-100 group-hover:text-indigo-400 cursor-pointer hover:underline flex items-center gap-1"
                        >
                          {link.title}
                          <ExternalLink className="h-3 w-3 inline text-slate-500 group-hover:text-indigo-400 transition" />
                        </h3>

                        {catInfo ? (
                          <span 
                            className="px-2 py-0.5 rounded text-[9px] font-bold uppercase text-white"
                            style={{ backgroundColor: catInfo.color }}
                          >
                            {catInfo.name}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase text-slate-400 bg-slate-700">
                            Lainnya
                          </span>
                        )}

                        <span className={`text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded ${
                          link.priority === 'tinggi' ? 'bg-red-550/10 text-red-400' : link.priority === 'sedang' ? 'bg-amber-550/10 text-amber-400' : 'bg-slate-700/50 text-slate-400'
                        }`}>
                          {link.priority}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 truncate mt-0.5 pr-4">
                        {link.url}
                      </p>

                      {link.description && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">{link.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-slate-800/40 sm:border-t-0 pt-3 sm:pt-0">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 sm:mr-4">
                      <Eye className="h-3 w-3" />
                      {link.clicks || 0} klik
                    </span>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => handleCopyLink(link.url, e)}
                        className="p-2 bg-slate-900 hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-400 rounded-lg transition"
                        title="Salin Tautan"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleOpenEditLink(link)}
                        className="p-2 bg-slate-900 hover:bg-slate-700 text-slate-400 hover:text-blue-450 rounded-lg transition"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteLink(link.id)}
                        className="p-2 bg-slate-900 hover:bg-red-500/10 text-slate-400 hover:text-red-450 rounded-lg transition"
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
      <footer className="border-t border-slate-850 mt-16 bg-slate-900/40 py-8 px-4 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 LinkBank Master. Semua data disimpan secara lokal pada browser Anda.</p>
          <div className="flex gap-4">
            <a href="https://github.com" target="_blank" className="hover:text-indigo-400 transition">Github</a>
            <span className="text-slate-700">|</span>
            <a href="https://google.com" target="_blank" className="hover:text-indigo-400 transition">Bantuan</a>
          </div>
        </div>
      </footer>

      {/* --- MODAL TAMBAH/EDIT LINK --- */}
      {isLinkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900">
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Bookmark className="h-4.5 w-4.5 text-indigo-500" />
                {editingLink ? 'Sunting Tautan' : 'Tambah Tautan Baru'}
              </h3>
              <button 
                onClick={() => setIsLinkModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 transition p-1.5 rounded-lg hover:bg-slate-800"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSaveLink} className="p-6 space-y-4">
              
              {/* Judul Link */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1.5">Judul Tautan *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: GitHub Repository, Figma Desain..."
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none transition"
                />
              </div>

              {/* URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1.5">Alamat URL Tautan (Link) *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: github.com atau https://my-portfolio.com"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none transition"
                />
              </div>

              {/* Kategori & Prioritas */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-350 mb-1.5">Kategori</label>
                  <select 
                    value={linkCat}
                    onChange={(e) => setLinkCat(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 text-sm text-slate-100 outline-none transition"
                  >
                    <option value="">Tanpa Kategori</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-350 mb-1.5">Prioritas Utama</label>
                  <select 
                    value={linkPriority}
                    onChange={(e) => setLinkPriority(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 text-sm text-slate-100 outline-none transition"
                  >
                    <option value="tinggi">Tinggi ⭐⭐⭐</option>
                    <option value="sedang">Sedang ⭐⭐</option>
                    <option value="rendah">Rendah ⭐</option>
                  </select>
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1.5">Deskripsi Ringkas (Opsional)</label>
                <textarea 
                  rows={2}
                  placeholder="Tulis ringkasan singkat untuk mengingatkan Anda isi link ini..."
                  value={linkDesc}
                  onChange={(e) => setLinkDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-slate-100 outline-none transition resize-none"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1.5">Tagar / Label (Pisahkan dengan koma)</label>
                <input 
                  type="text" 
                  placeholder="Contoh: portfolio, inspirasi, js, react"
                  value={linkTags}
                  onChange={(e) => setLinkTags(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none transition"
                />
                <p className="text-[10px] text-slate-550 mt-1">Gunakan kata kunci pencarian yang relevan agar mempermudah pencarian.</p>
              </div>

              {/* Tombol Simpan */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/40">
                <button 
                  type="button"
                  onClick={() => setIsLinkModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 transition"
                >
                  Batalkan
                </button>
                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-555 text-white font-medium px-5 py-2 rounded-xl transition text-xs"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden transform transition-all">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Folder className="h-4 w-4 text-emerald-500" />
                Manajemen Kategori
              </h3>
              <button 
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 transition p-1"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Form Tambah Kategori */}
              <form onSubmit={handleAddCategory} className="space-y-3 pb-6 border-b border-slate-800/60">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Tambah Kategori Baru</p>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Nama Kategori"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-xs text-slate-100 outline-none transition"
                  />
                  <input 
                    type="color" 
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer p-1"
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
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Kategori Saat Ini ({categories.length})</p>
                
                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                  {categories.map(cat => {
                    const count = links.filter(l => l.categoryId === cat.id).length;
                    return (
                      <div 
                        key={cat.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/45 border border-slate-850 hover:border-slate-800 transition"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                          <span className="text-xs font-medium text-slate-200">{cat.name}</span>
                          <span className="text-[10px] text-slate-500">({count} link)</span>
                        </div>
                        <button 
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="p-1 text-slate-500 hover:text-red-400 transition"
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
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-850 border border-slate-800 text-xs shadow-2xl animate-in slide-in-from-bottom-5">
          {toastMessage.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-red-400" />
          ) : (
            <CheckCircle className="h-4 w-4 text-emerald-400" />
          )}
          <span className="text-slate-200 font-medium">{toastMessage.text}</span>
        </div>
      )}

    </div>
  );
}