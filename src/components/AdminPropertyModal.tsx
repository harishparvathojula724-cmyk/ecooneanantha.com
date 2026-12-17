import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { ImagePlus, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { PRESET_PROPERTY_IMAGES } from '../data/showcaseProperties';
import { parseNumericPrice } from '../lib/whatsapp';
import {
  createProperty,
  updateProperty,
  uploadPropertyImage,
} from '../services/firestoreService';
import {
  AVAILABILITY_OPTIONS,
  PROPERTY_CATEGORIES,
  Property,
  PropertyAvailability,
  PropertyCategory,
  VALIDATION_LIMITS,
} from '../types';
import { PropertyImage } from './PropertyImage';

interface AdminPropertyModalProps {
  isOpen: boolean;
  editingProperty: Property | null;
  adminUid: string;
  onClose: () => void;
  onSaved: () => void;
}

export function AdminPropertyModal({
  isOpen,
  editingProperty,
  adminUid,
  onClose,
  onSaved,
}: AdminPropertyModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PropertyCategory>('Open Plots');
  const [location, setLocation] = useState(
    'Nustulapur Village, Timmapur Mandal, Karimnagar, Telangana'
  );
  const [plotSize, setPlotSize] = useState('');
  const [price, setPrice] = useState('');
  const [availability, setAvailability] = useState<PropertyAvailability>('Available');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(true);
  const [isLatestProject, setIsLatestProject] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [newHighlight, setNewHighlight] = useState('');
  const [manualImageUrl, setManualImageUrl] = useState('');

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setUploadProgress(null);

    if (editingProperty) {
      setName(editingProperty.name);
      setCategory(editingProperty.category);
      setLocation(editingProperty.location);
      setPlotSize(editingProperty.plotSize);
      setPrice(editingProperty.price);
      setAvailability(editingProperty.availability);
      setDescription(editingProperty.description);
      setFeatured(editingProperty.featured);
      setIsLatestProject(editingProperty.isLatestProject);
      setImages(editingProperty.images);
      setHighlights(editingProperty.highlights);
    } else {
      setName('');
      setCategory('Open Plots');
      setLocation('Nustulapur Village, Timmapur Mandal, Karimnagar, Telangana');
      setPlotSize('');
      setPrice('');
      setAvailability('Available');
      setDescription('');
      setFeatured(true);
      setIsLatestProject(true);
      setImages([PRESET_PROPERTY_IMAGES[0].url]);
      setHighlights(['Clear Title & Spot Registration', '100% Vaastu Compliant']);
    }
  }, [isOpen, editingProperty]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMsg(null);
    const remainingSlots = VALIDATION_LIMITS.property.imagesMax - images.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`Maximum ${VALIDATION_LIMITS.property.imagesMax} photos allowed per property.`);
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remainingSlots);
    for (const file of filesToUpload) {
      try {
        setUploadProgress(5);
        const downloadUrl = await uploadPropertyImage(file, (pct) => setUploadProgress(pct));
        setImages((prev) => [...prev, downloadUrl]);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Image upload failed. You can also paste an image URL or pick a preset photo below.'
        );
      } finally {
        setUploadProgress(null);
      }
    }
    e.target.value = '';
  };

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (images.length >= VALIDATION_LIMITS.property.imagesMax) {
      setErrorMsg(`Maximum ${VALIDATION_LIMITS.property.imagesMax} photos allowed.`);
      return;
    }
    if (trimmed.length > VALIDATION_LIMITS.property.imageUrlMax) {
      setErrorMsg('Image URL is too long (max 1000 characters).');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setManualImageUrl('');
  };

  const handleAddPreset = (url: string) => {
    if (images.includes(url)) return;
    if (images.length >= VALIDATION_LIMITS.property.imagesMax) {
      setErrorMsg(`Maximum ${VALIDATION_LIMITS.property.imagesMax} photos allowed.`);
      return;
    }
    setImages((prev) => [...prev, url]);
  };

  const handleAddHighlight = () => {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    if (highlights.length >= VALIDATION_LIMITS.property.highlightsMax) {
      setErrorMsg(`Maximum ${VALIDATION_LIMITS.property.highlightsMax} highlights allowed.`);
      return;
    }
    setHighlights((prev) => [...prev, trimmed.slice(0, VALIDATION_LIMITS.property.highlightMax)]);
    setNewHighlight('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < VALIDATION_LIMITS.property.nameMin) {
      setErrorMsg('Property name must be at least 2 characters.');
      return;
    }
    if (location.trim().length < VALIDATION_LIMITS.property.locationMin) {
      setErrorMsg('Location must be at least 2 characters.');
      return;
    }
    if (!plotSize.trim()) {
      setErrorMsg('Plot or flat size is required.');
      return;
    }
    const finalPrice = price.trim() || 'On Request';
    if (description.trim().length < VALIDATION_LIMITS.property.descriptionMin) {
      setErrorMsg('Description must be at least 10 characters.');
      return;
    }
    if (images.length < 1) {
      setErrorMsg('Please attach at least 1 property photo.');
      return;
    }

    const payload = {
      name: name.trim(),
      category,
      location: location.trim(),
      plotSize: plotSize.trim(),
      price: finalPrice,
      priceNumeric: parseNumericPrice(finalPrice),
      description: description.trim(),
      availability,
      featured,
      isLatestProject,
      images,
      highlights,
    };

    setSaving(true);
    try {
      if (editingProperty && !editingProperty.isShowcaseFallback) {
        await updateProperty(editingProperty.id, payload, adminUid);
      } else {
        await createProperty(payload, adminUid);
      }
      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Failed to save property. Please check your permissions and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B172A]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-prop-modal-title"
    >
      <div className="bg-[#F8F7F4] border border-[#D6CFC2] max-w-3xl w-full max-h-[92vh] overflow-y-auto my-auto">
        <div className="sticky top-0 z-10 bg-[#0B172A] text-white px-6 py-4 flex items-center justify-between border-b border-[#1E3252]">
          <div>
            <p className="text-xs text-[#D4A74A] font-medium">Property Inventory Manager</p>
            <h2 id="admin-prop-modal-title" className="font-display text-2xl font-semibold">
              {editingProperty ? `Edit: ${editingProperty.name}` : 'Add New Property'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close property form"
            className="p-2 text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6" noValidate>
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="prop-name" className="block text-xs font-semibold text-[#334155] mb-1.5">
                Property / Project Name *
              </label>
              <input
                id="prop-name"
                type="text"
                required
                maxLength={VALIDATION_LIMITS.property.nameMax}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Anantha Royal County"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              />
            </div>

            <div>
              <label htmlFor="prop-cat" className="block text-xs font-semibold text-[#334155] mb-1.5">
                Category *
              </label>
              <select
                id="prop-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              >
                {PROPERTY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prop-avail" className="block text-xs font-semibold text-[#334155] mb-1.5">
                Availability Status *
              </label>
              <select
                id="prop-avail"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as PropertyAvailability)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prop-size" className="block text-xs font-semibold text-[#334155] mb-1.5">
                Plot / Flat Size *
              </label>
              <input
                id="prop-size"
                type="text"
                required
                maxLength={VALIDATION_LIMITS.property.plotSizeMax}
                value={plotSize}
                onChange={(e) => setPlotSize(e.target.value)}
                placeholder="e.g., 200 Sq. Yards or 1,650 Sq. Ft."
                className="w-full px-3.5 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              />
            </div>

            <div>
              <label htmlFor="prop-price" className="block text-xs font-semibold text-[#334155] mb-1.5">
                Price (Display Label) *
              </label>
              <input
                id="prop-price"
                type="text"
                required
                maxLength={VALIDATION_LIMITS.property.priceMax}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., ₹ 28,00,000 or ₹ 1.45 Cr"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D6CFC2] text-sm font-mono tabular-nums text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prop-loc" className="block text-xs font-semibold text-[#334155] mb-1.5">
                Location *
              </label>
              <input
                id="prop-loc"
                type="text"
                required
                maxLength={VALIDATION_LIMITS.property.locationMax}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Nustulapur Village, Timmapur Mandal, Karimnagar, Telangana"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prop-desc" className="block text-xs font-semibold text-[#334155] mb-1.5">
                Property Description *
              </label>
              <textarea
                id="prop-desc"
                rows={4}
                required
                maxLength={VALIDATION_LIMITS.property.descriptionMax}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe road widths, approvals, nearby landmarks, and investment highlights..."
                className="w-full px-3.5 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              />
            </div>
          </div>

          {/* Visibility checkboxes */}
          <div className="flex flex-wrap gap-6 bg-white border border-[#E2DDD3] p-4">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0B172A] cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#0B172A]"
              />
              <span>Show in Featured Properties</span>
            </label>
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0B172A] cursor-pointer">
              <input
                type="checkbox"
                checked={isLatestProject}
                onChange={(e) => setIsLatestProject(e.target.checked)}
                className="w-4 h-4 accent-[#0B172A]"
              />
              <span>Highlight in Latest Projects</span>
            </label>
          </div>

          {/* Image Upload & Gallery */}
          <div className="bg-white border border-[#E2DDD3] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0B172A]">
                  Property Photos ({images.length}/{VALIDATION_LIMITS.property.imagesMax})
                </h3>
                <p className="text-xs text-[#64748B]">
                  Upload to Firebase Storage (max 5 MB) or add image URLs.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] transition-colors cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {uploadProgress !== null && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-[#0B172A]">
                  <span>Uploading to Firebase Storage...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#E2DDD3]">
                  <div
                    className="h-full bg-[#C59333] transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative aspect-[4/3] border border-[#E2DDD3] bg-[#0B172A] group overflow-hidden"
                  >
                    <PropertyImage src={url} alt={`Uploaded photo ${idx + 1}`} titleFallback={name} />
                    <button
                      type="button"
                      aria-label={`Remove image ${idx + 1}`}
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1.5 right-1.5 p-1 bg-[#0B172A]/85 text-white hover:bg-[#B91C1C] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="url"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Or paste an image URL (https://...)"
                className="flex-1 px-3 py-2 border border-[#D6CFC2] text-xs text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              />
              <button
                type="button"
                onClick={handleAddManualUrl}
                className="px-3.5 py-2 border border-[#0B172A] text-xs font-semibold text-[#0B172A] hover:bg-[#0B172A] hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add URL</span>
              </button>
            </div>

            <div className="pt-1">
              <p className="text-[11px] font-medium text-[#64748B] mb-2">
                Quick-attach architectural presets:
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESET_PROPERTY_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => handleAddPreset(preset.url)}
                    className="px-2.5 py-1 border border-[#D6CFC2] text-[11px] font-medium text-[#334155] hover:border-[#C59333] hover:text-[#0B172A] transition-colors cursor-pointer"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Highlights */}
          <div className="bg-white border border-[#E2DDD3] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#0B172A]">
              Property Highlights ({highlights.length}/{VALIDATION_LIMITS.property.highlightsMax})
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newHighlight}
                onChange={(e) => setNewHighlight(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddHighlight();
                  }
                }}
                placeholder="e.g., 40ft Blacktop Road"
                className="flex-1 px-3 py-2 border border-[#D6CFC2] text-xs text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              />
              <button
                type="button"
                onClick={handleAddHighlight}
                className="px-3.5 py-2 bg-[#EFECE6] text-xs font-semibold text-[#0B172A] hover:bg-[#E2DDD3] transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
            {highlights.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {highlights.map((h, i) => (
                  <span
                    key={`${h}-${i}`}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-[#F8F7F4] border border-[#E2DDD3] text-xs text-[#0B172A]"
                  >
                    <span>{h}</span>
                    <button
                      type="button"
                      onClick={() => setHighlights((prev) => prev.filter((_, idx) => idx !== i))}
                      aria-label={`Remove highlight ${h}`}
                      className="text-[#64748B] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E2DDD3]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-[#D6CFC2] text-xs font-semibold text-[#334155] hover:border-[#0B172A] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadProgress !== null}
              className="px-6 py-2.5 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span>{saving ? 'Saving Property...' : 'Save Property'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
