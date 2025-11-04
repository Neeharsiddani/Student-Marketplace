'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productUpdateSchema, type ProductUpdateInput } from '@/lib/validations/product';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Upload, Package, Camera, Info, Save, X, IndianRupee } from 'lucide-react';
import { 
  uploadImageToStorage, 
  compressImage as compressImageFile 
} from '@/lib/utils/imageUpload';

export function ProductFormEdit({
  product,
  categories,
}: {
  product: any;
  categories: Array<{ id: string; name: string }>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>(product.images || []);
  const router = useRouter();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ProductUpdateInput>({
    resolver: zodResolver(productUpdateSchema),
    defaultValues: {
      title: product.title,
      description: product.description,
      price: typeof product.price === 'string' ? parseFloat(product.price) : Number(product.price),
      categoryId: product.category_id,
      condition: product.condition as 'new' | 'like_new' | 'used' | 'fair',
      images: product.images || [],
      reasonForSelling: product.reason_for_selling || '',
    },
  });

  const [uploadingImages, setUploadingImages] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError('You must be logged in to upload images');
      return;
    }

    const filesArray = Array.from(files).slice(0, 5 - imageUrls.length);
    if (filesArray.length === 0) {
      setError('You can only upload up to 5 images');
      return;
    }

    const urls: string[] = [...imageUrls];
    let loadedCount = 0;
    setError(null);
    setUploadingImages(true);

    for (const file of filesArray) {
      if (file.size > 10 * 1024 * 1024) {
        setError(`Image "${file.name}" is too large. Maximum size is 10MB per image.`);
        continue;
      }

      if (!file.type.startsWith('image/')) {
        setError(`"${file.name}" is not a valid image file.`);
        continue;
      }

      try {
        // Compress image first
        const compressedFile = await compressImageFile(file);
        
        // Upload to Supabase Storage (with productId for permanent location)
        const imageUrl = await uploadImageToStorage(compressedFile, user.id, product.id);
        urls.push(imageUrl);
        loadedCount++;
        
        if (loadedCount === filesArray.length) {
          setImageUrls(urls);
          setValue('images', urls);
          setError(null);
          setUploadingImages(false);
        }
      } catch (err: any) {
        setError(`Failed to process image "${file.name}": ${err.message}`);
        setUploadingImages(false);
      }
    }
  };

  const removeImage = (index: number) => {
    const newUrls = imageUrls.filter((_, i) => i !== index);
    setImageUrls(newUrls);
    setValue('images', newUrls);
  };

  const onSubmit = async (data: ProductUpdateInput) => {
    setLoading(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError('You must be logged in to update a listing');
      setLoading(false);
      return;
    }

    // Build update object - only include fields that have values
    const updateData: any = {};

    if (data.title) updateData.title = data.title;
    if (data.description) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = Number(data.price);
    if (data.categoryId) updateData.category_id = data.categoryId;
    if (data.condition) updateData.condition = data.condition;
    if (data.images) updateData.images = data.images;
    if (data.reasonForSelling !== undefined) {
      updateData.reason_for_selling = data.reasonForSelling.trim() || null;
    }

    updateData.updated_at = new Date().toISOString();

    try {
      const { error: updateError } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', product.id)
        .eq('seller_id', user.id);

      if (updateError) {
        console.error('Update error:', updateError);
        setError(updateError.message || 'Failed to update listing');
        setLoading(false);
        return;
      }

      // Success! Redirect back to listings
      router.push('/dashboard/listings');
      router.refresh();
    } catch (err: any) {
      console.error('Unexpected error:', err);
      setError(err.message || 'An unexpected error occurred');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-lg p-8 space-y-8">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Basic Information Section */}
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
          <Package className="h-5 w-5 mr-2 text-primary-600" />
          Basic Information
        </h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Item Title <span className="text-red-500">*</span>
            </label>
            <input
              {...register('title')}
              type="text"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
              placeholder="e.g., Calculus Textbook - 5th Edition"
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              {...register('description')}
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
              placeholder="Describe your item in detail..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Why are you selling this? <span className="text-gray-400">(Optional)</span>
            </label>
            <textarea
              {...register('reasonForSelling')}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
              placeholder="e.g., Graduating and moving, no longer needed..."
            />
            {errors.reasonForSelling && (
              <p className="mt-1 text-sm text-red-600">{errors.reasonForSelling.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Pricing & Details Section */}
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
          <IndianRupee className="h-5 w-5 mr-2 text-primary-600" />
          Pricing & Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price (₹) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">
                ₹
              </span>
              <input
                {...register('price', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
              />
            </div>
            {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Condition <span className="text-red-500">*</span>
            </label>
            <select
              {...register('condition')}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
            >
              <option value="new">New - Brand new, unused</option>
              <option value="like_new">Like New - Gently used, excellent condition</option>
              <option value="used">Used - Good condition, some wear</option>
              <option value="fair">Fair - Functional but shows wear</option>
            </select>
            {errors.condition && (
              <p className="mt-1 text-sm text-red-600">{errors.condition.message}</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            {...register('categoryId')}
            defaultValue={product.category_id}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="mt-1 text-sm text-red-600">{errors.categoryId.message}</p>
          )}
        </div>
      </div>

      {/* Images Section */}
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
          <Camera className="h-5 w-5 mr-2 text-primary-600" />
          Photos
        </h2>

        <div>
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              imageUrls.length > 0
                ? 'border-primary-300 bg-primary-50'
                : 'border-gray-300 hover:border-primary-400 bg-gray-50'
            }`}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className="cursor-pointer flex flex-col items-center"
            >
              <Upload className="h-12 w-12 text-gray-400 mb-3" />
              <span className="text-primary-600 hover:text-primary-700 font-semibold mb-1">
                {imageUrls.length > 0 ? 'Add more images' : 'Click to upload images'}
              </span>
              <span className="text-sm text-gray-500">
                {imageUrls.length === 0 && 'Upload up to 5 images (PNG, JPG, or GIF)'}
                {imageUrls.length > 0 && `${imageUrls.length}/5 images selected`}
              </span>
            </label>
          </div>

          {imageUrls.length > 0 && (
            <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
              {imageUrls.map((url, idx) => (
                <div key={idx} className="relative group">
                  <img
                    src={url}
                    alt={`Preview ${idx + 1}`}
                    className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                  />
                  {idx === 0 && (
                    <div className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded font-semibold">
                      Main
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    title="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Submit Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-primary-600 text-white py-4 rounded-xl font-semibold hover:bg-primary-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg text-lg flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              <span>Save Changes</span>
            </>
          )}
        </button>
        <Link
          href="/dashboard/listings"
          className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-colors text-center text-lg flex items-center justify-center space-x-2"
        >
          <X className="h-5 w-5" />
          <span>Cancel</span>
        </Link>
      </div>
    </form>
  );
}

