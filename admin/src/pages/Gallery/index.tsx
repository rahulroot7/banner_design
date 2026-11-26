import React, { useState, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  Sparkles,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Star,
  Upload,
  MapPin,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { useAdminGalleryStore } from '../../stores/useAdminGalleryStore';
import { GalleryItem } from '../../types';
import { Modal } from '../../components/common/Modal';
import { adminApiClient } from '../../services/api';

const GALLERY_CATEGORIES = [
  { value: 'all', label: 'All Portfolio Works' },
  { value: 'ai-banners', label: 'AI Generated Concepts' },
  { value: 'flex-banners', label: 'Real Flex Banners' },
  { value: 'standees', label: 'Roll-Up Standees' },
  { value: 'shop-boards', label: 'Shop Boards' },
  { value: 'glow-sign', label: 'Glow Signboards' }
];

export const GalleryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const actionFromUrl = searchParams.get('action');

  const {
    galleryItems,
    selectedCategory,
    setSelectedCategory,
    fetchGalleryFromBackend,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    toggleFeatured
  } = useAdminGalleryStore();

  React.useEffect(() => {
    fetchGalleryFromBackend();
  }, [fetchGalleryFromBackend]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'ai-banners' as GalleryItem['category'],
    categoryLabel: 'AI Generated Banner',
    image: '',
    aspectRatio: '16:9',
    description: '',
    clientOrLocation: '',
    isAiGenerated: false,
    featured: false,
    tagsString: ''
  });

  React.useEffect(() => {
    if (actionFromUrl === 'new') {
      openAddModal();
      setSearchParams({});
    }
  }, [actionFromUrl]);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      category: 'ai-banners',
      categoryLabel: 'AI Generated Banner',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      aspectRatio: '16:9',
      description: '',
      clientOrLocation: 'Kushinagar, Uttar Pradesh',
      isAiGenerated: true,
      featured: true,
      tagsString: 'AI Banner, Concept, HD'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      category: item.category,
      categoryLabel: item.categoryLabel,
      image: item.image,
      aspectRatio: item.aspectRatio,
      description: item.description,
      clientOrLocation: item.clientOrLocation,
      isAiGenerated: !!item.isAiGenerated,
      featured: !!item.featured,
      tagsString: item.tags.join(', ')
    });
    setIsModalOpen(true);
  };

  const handleCategoryChange = (cat: GalleryItem['category']) => {
    const found = GALLERY_CATEGORIES.find((c) => c.value === cat);
    setFormData((prev) => ({
      ...prev,
      category: cat,
      categoryLabel: found ? found.label : cat
    }));
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await adminApiClient.post('/upload/gallery/single', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success && res.data.file?.url) {
        setFormData((prev) => ({
          ...prev,
          image: res.data.file.url
        }));
        Swal.fire({
          icon: 'success',
          title: 'Gallery Image Uploaded!',
          text: 'Saved into uploads/gallery/',
          timer: 1400,
          showConfirmButton: false
        });
      }
    } catch (err) {
      console.error('Failed to upload gallery image', err);
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: 'Failed to upload gallery image.'
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.image.trim()) {
      Swal.fire('Required Fields', 'Please fill title and provide an image.', 'warning');
      return;
    }

    const tags = formData.tagsString
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingItem) {
      updateGalleryItem(editingItem.id, {
        title: formData.title,
        category: formData.category,
        categoryLabel: formData.categoryLabel,
        image: formData.image,
        aspectRatio: formData.aspectRatio,
        description: formData.description,
        clientOrLocation: formData.clientOrLocation,
        isAiGenerated: formData.isAiGenerated,
        featured: formData.featured,
        tags
      });
      Swal.fire({
        icon: 'success',
        title: 'Gallery Item Updated!',
        timer: 1500,
        showConfirmButton: false
      });
    } else {
      addGalleryItem({
        title: formData.title,
        category: formData.category,
        categoryLabel: formData.categoryLabel,
        image: formData.image,
        aspectRatio: formData.aspectRatio,
        description: formData.description,
        clientOrLocation: formData.clientOrLocation,
        isAiGenerated: formData.isAiGenerated,
        featured: formData.featured,
        tags
      });
      Swal.fire({
        icon: 'success',
        title: 'Added to Gallery!',
        text: `"${formData.title}" added to portfolio.`,
        confirmButtonColor: '#ff6b00'
      });
    }

    setIsModalOpen(false);
  };

  const filteredItems = useMemo(() => {
    return galleryItems.filter((g) => {
      if (selectedCategory !== 'all' && g.category !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [galleryItems, selectedCategory]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-extrabold text-navy-900">
              Work Portfolio & AI Banner Gallery
            </h1>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
              {filteredItems.length} Items
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Upload pictures of real printed banners from Kushinagar workshop & AI concept inspirations for customers.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Work to Gallery</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat.value
                ? 'bg-navy-900 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Gallery Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-soft">
          <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h4 className="font-heading font-bold text-navy-900 text-base">No Gallery Works Yet</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Upload pictures of real printed banners from Kushinagar workshop or AI concept inspirations.
          </p>
          <button
            onClick={openAddModal}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Work to Gallery</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden flex flex-col group hover:shadow-elevated transition-all"
            >
              {/* Image Preview */}
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
                  {item.isAiGenerated && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-brand-orange text-white shadow-xs flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" /> AI Concept
                    </span>
                  )}
                  {item.featured && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-xs flex items-center gap-1">
                      <Star className="w-2.5 h-2.5 fill-white" /> Featured
                    </span>
                  )}
                </div>

                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-white">
                  Ratio: {item.aspectRatio}
                </div>
              </div>

              {/* Details */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {item.categoryLabel}
                  </span>
                  <h3 className="font-heading font-bold text-sm text-navy-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.description}</p>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-2">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span className="truncate">{item.clientOrLocation}</span>
                  </div>
                </div>

                {/* Controls */}
                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => toggleFeatured(item.id)}
                    title="Toggle Featured"
                    className={`text-xs font-semibold px-2 py-1 rounded-lg border transition-colors flex items-center gap-1 ${
                      item.featured
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-50 text-slate-500 border-slate-200 hover:text-amber-600'
                    }`}
                  >
                    <Star className={`w-3 h-3 ${item.featured ? 'fill-amber-500' : ''}`} />
                    <span>Featured</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(item)}
                      title="Edit Item"
                      className="p-1.5 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={async () => {
                        const res = await Swal.fire({
                          title: 'Delete Portfolio Item?',
                          text: `Are you sure you want to remove "${item.title}"?`,
                          icon: 'warning',
                          showCancelButton: true,
                          confirmButtonColor: '#e11d48',
                          cancelButtonColor: '#64748b',
                          confirmButtonText: 'Yes, Delete'
                        });
                        if (res.isConfirmed) {
                          deleteGalleryItem(item.id);
                          Swal.fire({
                            icon: 'success',
                            title: 'Deleted!',
                            timer: 1200,
                            showConfirmButton: false
                          });
                        }
                      }}
                      title="Delete Item"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-slate-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT GALLERY MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Work Portfolio Item' : 'Upload Work to Gallery'}
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. 40x20 ft Roadside Hoarding at NH-28 Kasia"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-primary focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleCategoryChange(e.target.value as GalleryItem['category'])}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                {GALLERY_CATEGORIES.filter((c) => c.value !== 'all').map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Aspect Ratio
              </label>
              <select
                value={formData.aspectRatio}
                onChange={(e) => setFormData({ ...formData, aspectRatio: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                <option value="16:9">16:9 Landscape</option>
                <option value="2:1">2:1 Hoarding</option>
                <option value="1:1">1:1 Square</option>
                <option value="1:2">1:2 Standee Vertical</option>
              </select>
            </div>
          </div>

          {/* Image URL & File Upload */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Image URL or File Upload *
            </label>
            <div className="space-y-2">
              <input
                type="text"
                required
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                placeholder="https://... or choose file below"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200">
                {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" /> : <Upload className="w-3.5 h-3.5" />}
                <span>{uploadingImage ? 'Uploading to Server...' : 'Upload From Computer'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={handleImageFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Client / Kushinagar Location
              </label>
              <input
                type="text"
                value={formData.clientOrLocation}
                onChange={(e) => setFormData({ ...formData, clientOrLocation: e.target.value })}
                placeholder="e.g. Kasia Main Market, Kushinagar"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="flex items-center gap-4 pt-5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isAiGenerated}
                  onChange={(e) => setFormData({ ...formData, isAiGenerated: e.target.checked })}
                  className="w-4 h-4 rounded text-brand-orange"
                />
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-brand-orange" /> AI Concept
                </span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span className="text-xs font-bold text-slate-700">Featured</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g. Backlit LED glowing sign installed with aluminium composite panel base."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs"
            >
              {editingItem ? 'Save Gallery Changes' : 'Upload to Gallery'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
