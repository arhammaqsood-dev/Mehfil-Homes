'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ArrowUpRight,
  Play,
  Pause,
  Calendar,
  Check,
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/properties';
const INQUIRY_URL = 'http://localhost:5000/api/inquiries';

const IMAGE_PRESETS = [
  {
    label: 'Cedar Pavilion',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
  },
  {
    label: 'Concrete Courtyard',
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
  },
  {
    label: 'Nordic Timber',
    url: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1400&q=85',
  },
  {
    label: 'Limestone Villa',
    url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=85',
  },
];

export default function AlderAndStoneArchitecturalPage() {
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Controls
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState('All');
  const [sort, setSort] = useState('newest');
  const [manageMode, setManageMode] = useState(false);

  // Hero Film State
  const [filmPlaying, setFilmPlaying] = useState(true);
  const videoRef = useRef(null);

  // Drawers & Modals
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [viewingsDrawerOpen, setViewingsDrawerOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Private Viewing Inquiry Form
  const [inquiryForm, setInquiryForm] = useState({
    buyerName: '',
    email: '',
    visitDate: '',
    notes: '',
  });
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  // Create / Edit Property Form
  const [form, setForm] = useState({
    refCode: '',
    title: '',
    location: '',
    price: '',
    type: 'House',
    status: 'For Sale',
    architect: 'Studio Alder',
    yearBuilt: 2023,
    beds: 3,
    baths: 2,
    sqft: 2400,
    image: IMAGE_PRESETS[0].url,
    description: '',
  });

  // Toggle Hero Ambient Film
  const toggleHeroFilm = () => {
    const nextState = !filmPlaying;
    setFilmPlaying(nextState);
    if (videoRef.current) {
      if (nextState) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  };

  // READ: Fetch Properties from Express + MongoDB
  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search, type: activeType, sort });
      const res = await fetch(`${API_URL}?${params.toString()}`);
      const json = await res.json();
      if (json.success) setProperties(json.data);
    } catch (err) {
      console.error('Failed to fetch properties:', err);
    } finally {
      setLoading(false);
    }
  };

  // READ: Fetch Private Viewing Inquiries
  const fetchInquiries = async () => {
    try {
      const res = await fetch(INQUIRY_URL);
      const json = await res.json();
      if (json.success) setInquiries(json.data);
    } catch (err) {
      console.error('Failed to fetch inquiries:', err);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [search, activeType, sort]);

  useEffect(() => {
    fetchInquiries();
  }, []);

  // CREATE & UPDATE (POST / PUT)
  const handleSaveProperty = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      refCode: form.refCode.trim() || `AS-${Math.floor(2000 + Math.random() * 8000)}`,
      price: Number(form.price),
      yearBuilt: Number(form.yearBuilt),
      beds: Number(form.beds),
      baths: Number(form.baths),
      sqft: Number(form.sqft),
    };

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (json.success) {
      closeEditor();
      fetchProperties();
    } else {
      alert(json.error || 'Unable to save property');
    }
  };

  // DELETE Property
  const handleDeleteProperty = async (id, e) => {
    if (e) e.stopPropagation();
    if (!confirm('Remove this residence from the MongoDB register?')) return;
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) {
      if (selectedProperty?._id === id) setSelectedProperty(null);
      fetchProperties();
    }
  };

  // CREATE Private Viewing Inquiry
  const handleBookViewing = async (e) => {
    e.preventDefault();
    if (!selectedProperty) return;
    const res = await fetch(INQUIRY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...inquiryForm,
        propertyId: selectedProperty._id,
        propertyTitle: selectedProperty.title,
        refCode: selectedProperty.refCode || 'AS-2041',
      }),
    });
    const json = await res.json();
    if (json.success) {
      setInquirySubmitted(true);
      setInquiryForm({ buyerName: '', email: '', visitDate: '', notes: '' });
      fetchInquiries();
    }
  };

  // DELETE Private Viewing Inquiry
  const handleCancelInquiry = async (id) => {
    await fetch(`${INQUIRY_URL}/${id}`, { method: 'DELETE' });
    fetchInquiries();
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      refCode: `AS-${Math.floor(2050 + Math.random() * 900)}`,
      title: '',
      location: '',
      price: '',
      type: 'House',
      status: 'For Sale',
      architect: 'Studio Alder',
      yearBuilt: 2024,
      beds: 3,
      baths: 2,
      sqft: 2450,
      image: IMAGE_PRESETS[0].url,
      description: '',
    });
    setEditorOpen(true);
  };

  const openEditModal = (item, e) => {
    if (e) e.stopPropagation();
    setEditingId(item._id);
    setForm({
      refCode: item.refCode || 'AS-2041',
      title: item.title,
      location: item.location,
      price: item.price,
      type: item.type,
      status: item.status,
      architect: item.architect || 'Studio Alder',
      yearBuilt: item.yearBuilt || 2023,
      beds: item.beds,
      baths: item.baths,
      sqft: item.sqft,
      image: item.image,
      description: item.description || '',
    });
    setSelectedProperty(null);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditingId(null);
  };

  const statusBadgeStyle = (status) => {
    if (status === 'Sold') return 'bg-[#1A1917] text-white';
    if (status === 'Under Offer') return 'bg-[#B55438] text-white';
    return 'bg-[#1B4332] text-white';
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1A1917]">
      {/* Architectural Hairline Header */}
<header className="sticky top-0 z-30 border-b border-[#E4E0D8] bg-[#FBF9F5]/95 backdrop-blur">
  <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
    <div className="flex min-w-0 items-center gap-3">
      <span className="truncate font-serif text-lg font-medium tracking-tight text-[#1A1917] sm:text-3xl">
        Mehfil Homes
      </span>
      
    </div>

    <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <button
        type="button"
        onClick={() => setViewingsDrawerOpen(true)}
        className="flex items-center gap-1.5 rounded-[2px] border border-[#D8D3C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1A1917] transition hover:border-[#1B4332] sm:px-3"
      >
        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#B55438]" />
        <span>Viewings</span>
        <span className="rounded-[2px] bg-[#F4F1EA] px-1.5 py-0.5 font-mono text-[10px] text-[#1B4332]">
          {inquiries.length}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setManageMode(!manageMode)}
        className={`hidden rounded-[2px] border px-3.5 py-1.5 text-xs font-medium transition sm:inline-block ${
          manageMode
            ? 'border-[#B55438] bg-[#B55438] text-white'
            : 'border-[#D8D3C8] bg-white text-[#1A1917] hover:border-[#1A1917]'
        }`}
      >
        {manageMode ? 'Exit Manage' : 'Manage'}
      </button>

      <button
        type="button"
        onClick={openCreateModal}
        className="flex items-center gap-1 rounded-[2px] bg-[#1B4332] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#143326] sm:gap-1.5 sm:px-4"
      >
        <Plus className="h-3.5 w-3.5 shrink-0" />
        <span>Add</span>
      </button>
    </nav>
  </div>
</header>

      {/* Full-Bleed Animated Architectural Hero Section */}
      <section className="relative h-[520px] w-full overflow-hidden border-b border-[#E4E0D8] bg-[#1A1917]">
        {/* Fallback Animated Image Layer */}
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
          className={`absolute inset-0 h-full w-full object-cover opacity-80 animate-kenburns ${
            !filmPlaying ? 'animate-kenburns-paused' : ''
          }`}
        />

        {/* Ambient Luxury Architecture Video Loop */}
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          // poster="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
          className="absolute inset-0 h-full w-full object-cover opacity-85"
        >
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-modern-luxury-house-with-a-pool-at-dusk-39744-large.mp4"
            type="video/mp4"
          />
        </video>

        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1917]/90 via-[#1A1917]/40 to-[#1A1917]/25" />


        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-12">
          <div className="mb-3 flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#E6DDD0]">
              Home Catalogue
            </span>
          </div>
          <h1 className="max-w-3xl font-serif text-4xl font-normal leading-[1.08] tracking-tight text-white sm:text-6xl">
            Contemporary homes made for connection.
          </h1>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 text-xs text-[#E6DDD0]">
            <p className="max-w-xl">
              Mehfil Homes — contemporary residences built around light, open courtyards, and effortless gathering.
            </p>
            <div className="flex items-center gap-6 font-mono">
              <span>ACTIVE LISTINGS: {properties.length}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Architectural Register */}
      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* Filter & Search Toolbar */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#E4E0D8] pb-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-6">
            {['All', 'House', 'Apartment', 'Townhouse', 'Cottage'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveType(tab)}
                className={`relative pb-2 text-sm transition ${
                  activeType === tab
                    ? 'font-medium text-[#1B4332]'
                    : 'text-[#6B675E] hover:text-[#1A1917]'
                }`}
              >
                {tab}
                {activeType === tab && (
                  <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[#B55438]" />
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 text-xs text-[#1A1917] outline-none focus:border-[#1B4332]"
            >
              <option value="newest">Sort: Recently Catalogued</option>
              <option value="price-asc">Guide Price: Low to High</option>
              <option value="price-desc">Guide Price: High to Low</option>
            </select>

            <div className="relative sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6B675E]" />
              <input
                type="text"
                placeholder="Search title, city, or ref..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-[2px] border border-[#D8D3C8] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="py-24 text-center font-mono text-xs uppercase tracking-widest text-[#6B675E]">
            Loading Architectural Register...
          </div>
        ) : properties.length === 0 ? (
          <div className="rounded-[2px] border border-[#E4E0D8] bg-white py-20 text-center">
            <p className="font-serif text-2xl text-[#1A1917]">No residences in the register yet.</p>
            <p className="mt-1 text-xs text-[#6B675E]">
              Publish your first architectural listing directly to MongoDB.
            </p>
            <button
              onClick={openCreateModal}
              className="mt-5 rounded-[2px] bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
            >
              + Catalogue First Residence
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {properties.map((item) => (
              <article
                key={item._id}
                onClick={() => {
                  setSelectedProperty(item);
                  setInquirySubmitted(false);
                }}
                className="group cursor-pointer border border-[#E4E0D8] bg-white transition hover:border-[#1B4332]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE6DD]">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-[2px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${statusBadgeStyle(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>

                  <span className="absolute bottom-3 left-3 rounded-[2px] bg-[#FBF9F5]/95 px-2 py-0.5 font-mono text-[10px] text-[#1A1917]">
                    {item.refCode || 'AS-2041'}
                  </span>

                  {/* Manage Mode / Hover CRUD Controls */}
                  <div
                    className={`absolute right-3 top-3 flex gap-1.5 transition ${
                      manageMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    <button
                      onClick={(e) => openEditModal(item, e)}
                      className="rounded-[2px] border border-[#E4E0D8] bg-white p-2 text-[#1A1917] hover:border-[#1B4332] hover:text-[#1B4332]"
                      title="Edit Residence (PUT)"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteProperty(item._id, e)}
                      className="rounded-[2px] border border-[#E4E0D8] bg-white p-2 text-[#B55438] hover:bg-[#B55438] hover:text-white"
                      title="Remove Residence (DELETE)"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-serif text-2xl font-medium leading-tight text-[#1A1917] group-hover:text-[#1B4332]">
                      {item.title}
                    </h2>
                    <span className="font-mono text-sm font-semibold text-[#1B4332]">
                      ${Number(item.price).toLocaleString()}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[#6B675E]">{item.location}</p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#EFECE4] pt-3 font-mono text-[11px] text-[#6B675E]">
                    <span>
                      {item.beds} BD · {item.baths} BA · {Number(item.sqft).toLocaleString()} SQ FT
                    </span>
                    <span className="flex items-center gap-0.5 text-[#B55438]">
                      DOSSIER <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Property Dossier Drawer */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1A1917]/50 backdrop-blur-[1px]">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#E4E0D8] bg-[#FBF9F5] p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-4">
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-[#B55438]">{selectedProperty.refCode || 'AS-2041'}</span>
                <span className="text-[#6B675E]">/</span>
                <span className="uppercase">{selectedProperty.status}</span>
              </div>
              <button
                onClick={() => setSelectedProperty(null)}
                className="rounded-[2px] border border-[#E4E0D8] bg-white p-1.5 text-[#1A1917] hover:border-[#1A1917]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 aspect-[16/10] overflow-hidden rounded-[2px] border border-[#E4E0D8] bg-[#EAE6DD]">
              <img
                src={selectedProperty.image}
                alt={selectedProperty.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-serif text-3xl font-medium text-[#1A1917]">
                  {selectedProperty.title}
                </h2>
                <p className="mt-1 text-sm text-[#6B675E]">{selectedProperty.location}</p>
              </div>
              <p className="font-mono text-xl font-semibold text-[#1B4332]">
                ${Number(selectedProperty.price).toLocaleString()}
              </p>
            </div>

            {/* Tabular Architectural Specs */}
            <div className="mt-6 grid grid-cols-2 border border-[#E4E0D8] bg-white font-mono text-xs sm:grid-cols-3">
              <div className="border-b border-r border-[#E4E0D8] p-3">
                <span className="block text-[10px] uppercase text-[#6B675E]">Typology</span>
                <span className="mt-1 block font-medium text-[#1A1917]">{selectedProperty.type}</span>
              </div>
              <div className="border-b border-[#E4E0D8] p-3 sm:border-r">
                <span className="block text-[10px] uppercase text-[#6B675E]">Architect</span>
                <span className="mt-1 block font-medium text-[#1A1917]">
                  {selectedProperty.architect || 'Studio Alder'}
                </span>
              </div>
              <div className="border-b border-r border-[#E4E0D8] p-3 sm:border-r-0">
                <span className="block text-[10px] uppercase text-[#6B675E]">Completed</span>
                <span className="mt-1 block font-medium text-[#1A1917]">
                  {selectedProperty.yearBuilt || 2023}
                </span>
              </div>
              <div className="border-r border-[#E4E0D8] p-3">
                <span className="block text-[10px] uppercase text-[#6B675E]">Bedrooms</span>
                <span className="mt-1 block font-medium text-[#1A1917]">{selectedProperty.beds}</span>
              </div>
              <div className="border-r border-[#E4E0D8] p-3">
                <span className="block text-[10px] uppercase text-[#6B675E]">Bathrooms</span>
                <span className="mt-1 block font-medium text-[#1A1917]">{selectedProperty.baths}</span>
              </div>
              <div className="p-3">
                <span className="block text-[10px] uppercase text-[#6B675E]">Floor Area</span>
                <span className="mt-1 block font-medium text-[#1A1917]">
                  {Number(selectedProperty.sqft).toLocaleString()} sq ft
                </span>
              </div>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-[#44403C]">
              {selectedProperty.description ||
                'Designed around natural daylight, raw timber joinery, and quiet indoor-outdoor transitions.'}
            </p>

            {/* Request Private Viewing Form */}
            <div className="mt-8 border-t border-[#E4E0D8] pt-6">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#B55438]">
                Private Appointments
              </span>
              <h3 className="mt-1 font-serif text-2xl text-[#1A1917]">Request a Private Viewing</h3>

              {inquirySubmitted ? (
                <div className="mt-4 flex items-center gap-2.5 rounded-[2px] border border-[#1B4332] bg-[#1B4332]/10 p-4 text-xs font-medium text-[#1B4332]">
                  <Check className="h-4 w-4" /> Viewing appointment recorded in MongoDB register.
                </div>
              ) : (
                <form onSubmit={handleBookViewing} className="mt-4 space-y-3 text-xs">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Full Name"
                      value={inquiryForm.buyerName}
                      onChange={(e) =>
                        setInquiryForm({ ...inquiryForm, buyerName: e.target.value })
                      }
                      className="rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2.5 outline-none focus:border-[#1B4332]"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email Address"
                      value={inquiryForm.email}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                      className="rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2.5 outline-none focus:border-[#1B4332]"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      required
                      type="date"
                      value={inquiryForm.visitDate}
                      onChange={(e) =>
                        setInquiryForm({ ...inquiryForm, visitDate: e.target.value })
                      }
                      className="rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2.5 outline-none focus:border-[#1B4332]"
                    />
                    <input
                      placeholder="Preferred time or note (optional)"
                      value={inquiryForm.notes}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, notes: e.target.value })}
                      className="rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2.5 outline-none focus:border-[#1B4332]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-[2px] bg-[#1B4332] py-2.5 font-medium text-white transition hover:bg-[#143326]"
                  >
                    Confirm Viewing Request
                  </button>
                </form>
              )}
            </div>

            {/* Dossier CRUD Actions */}
            <div className="mt-8 flex items-center justify-between border-t border-[#E4E0D8] pt-5">
              <button
                onClick={(e) => openEditModal(selectedProperty, e)}
                className="rounded-[2px] border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-medium text-[#1A1917] hover:border-[#1B4332]"
              >
                Edit Dossier (PUT)
              </button>
              <button
                onClick={() => handleDeleteProperty(selectedProperty._id)}
                className="rounded-[2px] border border-[#B55438]/40 bg-white px-4 py-2 text-xs font-medium text-[#B55438] hover:bg-[#B55438] hover:text-white"
              >
                Remove Listing (DELETE)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scheduled Private Viewings Register Drawer */}
      {viewingsDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1A1917]/50 backdrop-blur-[1px]">
          <div className="h-full w-full max-w-md overflow-y-auto border-l border-[#E4E0D8] bg-[#FBF9F5] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#B55438]">
                  MongoDB Inquiries
                </span>
                <h3 className="font-serif text-2xl text-[#1A1917]">Private Viewings</h3>
              </div>
              <button
                onClick={() => setViewingsDrawerOpen(false)}
                className="rounded-[2px] border border-[#E4E0D8] bg-white p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {inquiries.length === 0 ? (
              <p className="mt-12 text-center text-xs text-[#6B675E]">
                No private viewing appointments booked yet.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="rounded-[2px] border border-[#E4E0D8] bg-white p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-[#1B4332]">
                        {inq.propertyTitle || 'Residence Viewing'}
                      </span>
                      <button
                        onClick={() => handleCancelInquiry(inq._id)}
                        className="text-[#B55438] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="mt-1 font-medium text-[#1A1917]">
                      {inq.buyerName} · <span className="text-[#6B675E]">{inq.email}</span>
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#6B675E]">
                      Date: {inq.visitDate}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Residence Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1917]/50 p-4">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2px] border border-[#E4E0D8] bg-[#FBF9F5] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-[#E4E0D8] pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#B55438]">
                  {editingId ? 'PUT /api/properties/:id' : 'POST /api/properties'}
                </span>
                <h3 className="font-serif text-2xl text-[#1A1917]">
                  {editingId ? 'Edit Architectural Dossier' : 'Catalogue New Residence'}
                </h3>
              </div>
              <button onClick={closeEditor} className="text-[#6B675E] hover:text-[#1A1917]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProperty} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Ref Code
                  </label>
                  <input
                    value={form.refCode}
                    onChange={(e) => setForm({ ...form, refCode: e.target.value })}
                    placeholder="AS-2048"
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 font-mono outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Residence Title
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="The Larch Pavilion"
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Location
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Cotswolds, UK"
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Guide Price (USD)
                  </label>
                  <input
                    required
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="1450000"
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 font-mono outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Typology
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-2.5 py-2 outline-none focus:border-[#1B4332]"
                  >
                    <option>House</option>
                    <option>Apartment</option>
                    <option>Townhouse</option>
                    <option>Cottage</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Market Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-2.5 py-2 outline-none focus:border-[#1B4332]"
                  >
                    <option>For Sale</option>
                    <option>Under Offer</option>
                    <option>Sold</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Architect Studio
                  </label>
                  <input
                    value={form.architect}
                    onChange={(e) => setForm({ ...form, architect: e.target.value })}
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Year Completed
                  </label>
                  <input
                    type="number"
                    value={form.yearBuilt}
                    onChange={(e) => setForm({ ...form, yearBuilt: e.target.value })}
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 font-mono outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Beds
                  </label>
                  <input
                    required
                    type="number"
                    value={form.beds}
                    onChange={(e) => setForm({ ...form, beds: e.target.value })}
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 font-mono outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Baths
                  </label>
                  <input
                    required
                    type="number"
                    value={form.baths}
                    onChange={(e) => setForm({ ...form, baths: e.target.value })}
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 font-mono outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                    Sq Ft
                  </label>
                  <input
                    required
                    type="number"
                    value={form.sqft}
                    onChange={(e) => setForm({ ...form, sqft: e.target.value })}
                    className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 font-mono outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                  Photograph URL
                </label>
                <input
                  required
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 outline-none focus:border-[#1B4332]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setForm({ ...form, image: preset.url })}
                      className="rounded-[2px] border border-[#D8D3C8] bg-white px-2 py-1 text-[11px] text-[#6B675E] hover:border-[#1B4332] hover:text-[#1B4332]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#6B675E]">
                  Architectural Notes
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Materials, orientation, and spatial highlights..."
                  className="w-full rounded-[2px] border border-[#D8D3C8] bg-white px-3 py-2 outline-none focus:border-[#1B4332]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-[2px] border border-[#D8D3C8] bg-white px-4 py-2 text-[#6B675E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-[2px] bg-[#1B4332] px-5 py-2 font-medium text-white hover:bg-[#143326]"
                >
                  {editingId ? 'Save Changes' : 'Publish to Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
