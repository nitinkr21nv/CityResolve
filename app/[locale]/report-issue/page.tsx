"use client";
import { useState, useRef, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import LocationPicker from '../components/LocationPicker';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Navigation,
  Search,
  Tag,
  Flag,
  X,
} from 'lucide-react';

interface SearchSuggestion {
  display_name: string;
  lat: string;
  lon: string;
  place_id: string;
  type?: string;
  importance?: number;
}

const ISSUE_CATEGORIES = [
  'Road & Potholes',
  'Garbage & Sanitation',
  'Streetlights',
  'Water Supply',
  'Drainage & Sewage',
  'Road Maintenance',
  'Public Infrastructure',
  'Other',
];

const PRIORITIES = [
  { value: 'low', label: 'Low', hint: 'Minor inconvenience' },
  { value: 'medium', label: 'Medium', hint: 'Standard civic repair' },
  { value: 'high', label: 'High', hint: 'Impacts daily commute or safety' },
  { value: 'urgent', label: 'Urgent', hint: 'Immediate hazard / health risk' },
] as const;

const PATNA_PRESETS = [
  {
    label: 'Boring Road Crossing',
    address: 'Boring Road Crossing, Sri Krishna Puri, Patna, Bihar 800001',
    lat: 25.6127,
    lng: 85.1189,
  },
  {
    label: 'Kankarbagh Main Road',
    address: 'Kankarbagh Main Road, Kankarbagh, Patna, Bihar 800020',
    lat: 25.5988,
    lng: 85.1585,
  },
  {
    label: 'Bailey Road (Sheikhpura)',
    address: 'Bailey Road, Sheikhpura More, Patna, Bihar 800014',
    lat: 25.6083,
    lng: 85.0987,
  },
  {
    label: 'Fraser Road',
    address: 'Fraser Road, Dakbungalow Chauraha, Patna, Bihar 800001',
    lat: 25.6119,
    lng: 85.1376,
  },
];

export default function ReportIssue() {
  const { user } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('reportIssue');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Road & Potholes',
    priority: 'medium',
    location: '',
  });

  useEffect(() => {
    if (user?.role === 'authority') {
      router.push(`/${locale}/access-denied`);
    }
  }, [user, locale, router]);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [createdRefId, setCreatedRefId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [searchSuggestions, setSearchSuggestions] = useState<SearchSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const [selectedLocationForMap, setSelectedLocationForMap] = useState<
    { lat: number; lng: number; address: string } | undefined
  >(undefined);
  const suggestionRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: '', submit: '' }));

    if (name === 'location') {
      if (searchTimeout) clearTimeout(searchTimeout);
      if (value.trim().length > 2) {
        setShowSuggestions(true);
        const timeoutId = setTimeout(() => searchAddresses(value), 350);
        setSearchTimeout(timeoutId);
      } else {
        setShowSuggestions(false);
        setSearchSuggestions([]);
      }
    }
  };

  const searchAddresses = async (query: string) => {
    if (query.trim().length < 3) return;
    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&limit=6&addressdetails=1&countrycodes=in`
      );
      if (response.ok) {
        const results = await response.json();
        setSearchSuggestions(results);
      }
    } catch (error) {
      console.error('Address search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    const lat = parseFloat(suggestion.lat);
    const lng = parseFloat(suggestion.lon);
    setFormData((prev) => ({ ...prev, location: suggestion.display_name }));
    setSelectedLocationForMap({ lat, lng, address: suggestion.display_name });
    setShowSuggestions(false);
    setSearchSuggestions([]);
    setFormErrors((prev) => ({ ...prev, location: '' }));
  };

  const applyPreset = (preset: (typeof PATNA_PRESETS)[number]) => {
    setFormData((prev) => ({ ...prev, location: preset.address }));
    setSelectedLocationForMap({
      lat: preset.lat,
      lng: preset.lng,
      address: preset.address,
    });
    setFormErrors((prev) => ({ ...prev, location: '', submit: '' }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith('image/')) {
      setFormErrors((prev) => ({ ...prev, image: t('form.images.invalidTypeError') }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormErrors((prev) => ({ ...prev, image: t('form.images.maxSizeError') }));
      return;
    }

    setSelectedImage(file);
    setFormErrors((prev) => ({ ...prev, image: '' }));

    const reader = new FileReader();
    reader.onload = (event) => setImagePreview(event.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    const fileInput = document.getElementById('images') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setFormErrors((prev) => ({
        ...prev,
        location: 'Geolocation is not supported by this browser.',
      }));
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        let address = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        try {
          const response = await fetch(`/api/geocode?lat=${latitude}&lng=${longitude}`);
          if (response.ok) {
            const data = await response.json();
            if (data.address) address = data.address;
          }
        } catch {
          // fallback to coordinates
        }
        setFormData((prev) => ({ ...prev, location: address }));
        setSelectedLocationForMap({ lat: latitude, lng: longitude, address });
        setFormErrors((prev) => ({ ...prev, location: '' }));
        setIsGettingLocation(false);
      },
      () => {
        setIsGettingLocation(false);
        setFormErrors((prev) => ({
          ...prev,
          location: 'Unable to retrieve GPS location. Please select a location on the map.',
        }));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapLocationSelect = ({
    lat,
    lng,
    address,
  }: {
    lat: number;
    lng: number;
    address: string;
  }) => {
    setFormData((prev) => ({ ...prev, location: address }));
    setSelectedLocationForMap({ lat, lng, address });
    setFormErrors((prev) => ({ ...prev, location: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatedRefId(null);
    setStatusNotice(null);

    const errors: { [key: string]: string } = {};
    if (formData.title.trim().length < 5) {
      errors.title = 'Please enter a concise issue title (at least 5 characters).';
    }
    if (formData.description.trim().length < 15) {
      errors.description = 'Please describe the issue in at least 15 characters.';
    }
    if (!formData.location.trim()) {
      errors.location = 'Please choose a location or pin it on the map.';
    }
    if (!selectedLocationForMap) {
      errors.location = 'Please select a location preset, search result, or map pin.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsUploading(true);
    try {
      let imageUrls: string[] = [];

      if (selectedImage) {
        setStatusNotice(t('form.uploadingImage'));
        const uploadForm = new FormData();
        uploadForm.append('files', selectedImage);

        const uploadRes = await fetch('/api/upload-files', {
          method: 'POST',
          body: uploadForm,
        });

        if (!uploadRes.ok) {
          const errData = await uploadRes.json().catch(() => ({}));
          throw new Error(
            errData.error ||
              'Image upload failed. You can remove the image and submit text + map coordinates.'
          );
        }

        const uploadData = await uploadRes.json();
        imageUrls = (uploadData.files || []).map((f: any) => f.url).filter(Boolean);
      }

      setStatusNotice(t('form.submitting'));

      let userIdentifier = 'Anonymous';
      if (user) {
        const userAny = user as any;
        userIdentifier =
          userAny._id || userAny.id || user.name || user.email || 'Authenticated User';
      }

      const issueData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
        createdBy: userIdentifier,
        imageUrls,
        location: {
          coordinates: [selectedLocationForMap!.lng, selectedLocationForMap!.lat],
          address: selectedLocationForMap!.address || formData.location.trim(),
        },
      };

      const res = await fetch('/api/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(issueData),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || errData.error || 'Issue submission failed');
      }

      const result = await res.json();
      setCreatedRefId(
        result.referenceId || `CR-PTN-${String(result._id || '').slice(-6).toUpperCase()}`
      );
      setStatusNotice(null);
      setFormErrors({});
      setFormData({
        title: '',
        description: '',
        category: 'Road & Potholes',
        priority: 'medium',
        location: '',
      });
      setSelectedImage(null);
      setImagePreview(null);
      setSelectedLocationForMap(undefined);
    } catch (err) {
      setStatusNotice(null);
      setFormErrors({ submit: (err as Error).message || 'Submission failed' });
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0D9488]/10 text-[#0D9488] text-xs font-semibold uppercase tracking-wider mb-3">
            <MapPin className="w-3.5 h-3.5" />
            Civic Intake • Default Region: Patna, Bihar
          </span>
          <h1 className="text-3xl font-bold text-[#0F172A]">{t('title')}</h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">{t('subtitle')}</p>
        </div>

        {createdRefId && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#0D9488] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Complaint Registered Successfully
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Tracking Reference ID:{' '}
                  <span className="font-mono font-bold text-[#0D9488] bg-white px-2 py-0.5 rounded border border-emerald-200">
                    {createdRefId}
                  </span>
                </p>
              </div>
            </div>
            <Link
              href={`/${locale}/viewAll-issues`}
              className="btn-primary-gradient text-xs px-4 py-2 whitespace-nowrap"
            >
              Track in All Issues
            </Link>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
        >
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-[#0F172A] mb-2">
              {t('form.issueTitle.label')} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Broken streetlight near Boring Road Crossing"
              className={`w-full px-4 py-2.5 text-sm border rounded-xl outline-none transition-colors ${
                formErrors.title
                  ? 'border-red-500 bg-red-50/40'
                  : 'border-slate-300 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20'
              }`}
            />
            {formErrors.title && (
              <p className="text-red-600 text-xs mt-1.5">{formErrors.title}</p>
            )}
          </div>

          {/* Category & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="category"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] mb-2"
              >
                <Tag className="w-4 h-4 text-[#0D9488]" />
                Issue Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 outline-none"
              >
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="priority"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] mb-2"
              >
                <Flag className="w-4 h-4 text-[#0D9488]" />
                Priority Level
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label} — {p.hint}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-[#0F172A] mb-2"
            >
              {t('form.description.label')} <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              placeholder="Describe the exact problem, landmark, and how long it has persisted..."
              className={`w-full px-4 py-2.5 text-sm border rounded-xl outline-none transition-colors ${
                formErrors.description
                  ? 'border-red-500 bg-red-50/40'
                  : 'border-slate-300 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20'
              }`}
            />
            {formErrors.description && (
              <p className="text-red-600 text-xs mt-1.5">{formErrors.description}</p>
            )}
          </div>

          {/* Location */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label htmlFor="location" className="text-sm font-semibold text-[#0F172A]">
                {t('form.location.label')} <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={isGettingLocation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-[#0D9488] bg-[#0D9488]/10 hover:bg-[#0D9488]/20 disabled:opacity-50 transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                {isGettingLocation ? 'Detecting GPS...' : 'Use My GPS Location'}
              </button>
            </div>

            {/* Quick Patna Presets */}
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {PATNA_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-[#0D9488]/15 hover:text-[#0D9488] text-slate-700 font-medium transition-colors"
                >
                  + {preset.label}, Patna
                </button>
              ))}
            </div>

            <div className="relative" ref={suggestionRef}>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Search street, locality, or ward (e.g., Kankarbagh, Patna)"
                className={`w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl outline-none transition-colors ${
                  formErrors.location
                    ? 'border-red-500 bg-red-50/40'
                    : 'border-slate-300 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20'
                }`}
              />

              {showSuggestions && (
                <div className="absolute z-[999] w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto mt-1">
                  {isSearching ? (
                    <div className="px-4 py-3 text-xs text-slate-500">Searching places...</div>
                  ) : searchSuggestions.length > 0 ? (
                    searchSuggestions.map((suggestion, index) => (
                      <button
                        type="button"
                        key={suggestion.place_id || index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 border-b border-slate-100 last:border-b-0"
                      >
                        <p className="text-xs font-semibold text-[#0F172A]">
                          {suggestion.display_name.split(',')[0]}
                        </p>
                        <p className="text-[11px] text-slate-500 line-clamp-1">
                          {suggestion.display_name}
                        </p>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-xs text-slate-500">
                      No results found. Click on the map below to pin manually.
                    </div>
                  )}
                </div>
              )}
            </div>

            {formErrors.location && (
              <p className="text-red-600 text-xs mt-1.5">{formErrors.location}</p>
            )}

            <div className="mt-3">
              <LocationPicker
                onLocationSelect={handleMapLocationSelect}
                selectedLocation={selectedLocationForMap}
              />
            </div>
          </div>

          {/* Photo Evidence */}
          <div>
            <label htmlFor="images" className="block text-sm font-semibold text-[#0F172A] mb-2">
              {t('form.images.label')} <span className="text-xs font-normal text-slate-500">(Optional)</span>
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-5 text-center hover:border-[#0D9488] transition-colors bg-slate-50/50">
              <input
                type="file"
                id="images"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <label htmlFor="images" className="cursor-pointer block">
                <UploadCloud className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                <span className="text-sm text-[#0D9488] font-semibold">
                  {t('form.images.uploadText')}
                </span>
                <p className="text-slate-500 text-xs mt-1">{t('form.images.singleFileInfo')}</p>
              </label>
            </div>
            {formErrors.image && (
              <p className="text-red-600 text-xs mt-1.5">{formErrors.image}</p>
            )}

            {imagePreview && (
              <div className="mt-3 relative inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-36 rounded-xl border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove image"
                  className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center shadow hover:bg-red-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {formErrors.submit && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          {statusNotice && (
            <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs font-medium text-[#0D9488] text-center">
              {statusNotice}
            </div>
          )}

          <button
            type="submit"
            disabled={isUploading}
            className="w-full btn-accent-teal py-3 text-sm font-semibold disabled:opacity-50"
          >
            {isUploading ? t('form.submitting') : t('form.submit')}
          </button>

          <p className="text-center text-xs text-slate-500">{t('form.footer')}</p>
        </form>
      </div>
    </div>
  );
}
