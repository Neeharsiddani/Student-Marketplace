'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productCreateSchema, type ProductCreateInput } from '@/lib/validations/product';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Upload, Package, Camera, Info, IndianRupee } from 'lucide-react';
import { 
  uploadImageToStorage, 
  compressImage as compressImageFile, 
  moveTempImagesToProduct 
} from '@/lib/utils/imageUpload';

export function ProductForm({ categories }: { categories: Array<{ id: string; name: string }> }) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const router = useRouter();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ProductCreateInput>({
    resolver: zodResolver(productCreateSchema),
  });

  const [uploadingImages, setUploadingImages] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Limit to 5 images total
    const filesArray = Array.from(files).slice(0, 5 - imageUrls.length);
    if (filesArray.length === 0) {
      setError('You can only upload up to 5 images');
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError('You must be logged in to upload images');
      return;
    }

    const urls: string[] = [...imageUrls];
    let loadedCount = 0;
    setError(null);
    setUploadingImages(true);

    for (const file of filesArray) {
      // Validate file size (max 10MB per image before compression)
      if (file.size > 10 * 1024 * 1024) {
        setError(`Image "${file.name}" is too large. Maximum size is 10MB per image.`);
        continue;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError(`"${file.name}" is not a valid image file.`);
        continue;
      }

      try {
        // Compress image first
        const compressedFile = await compressImageFile(file);
        
        // Upload to Supabase Storage (falls back to base64 if storage fails)
        const imageUrl = await uploadImageToStorage(compressedFile, user.id);
        urls.push(imageUrl);
        loadedCount++;
        
        if (loadedCount === filesArray.length) {
          setImageUrls(urls);
          setValue('images', urls);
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

  const onSubmit = async (data: ProductCreateInput) => {
    setLoading(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError('You must be logged in to create a listing');
      setLoading(false);
      return;
    }

    // Security check: Verify student verification status
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('verified_student, full_name, student_id, campus_name')
      .eq('id', user.id)
      .single();

    if (profileError) {
      setError('Failed to verify your account. Please try again.');
      setLoading(false);
      return;
    }

    if (!profile?.verified_student) {
      setError(
        'Only verified students can post products. Please complete your profile with your full name, student ID, and campus name, then contact an administrator for verification.'
      );
      setLoading(false);
      return;
    }

    // Additional security check: Ensure profile is complete
    if (!profile.full_name || !profile.student_id || !profile.campus_name) {
      setError(
        'Please complete your profile (full name, student ID, and campus name) before posting products.'
      );
      setLoading(false);
      return;
    }

    // Validate images
    if (!data.images || data.images.length === 0) {
      setError('Please upload at least one image');
      setLoading(false);
      return;
    }

    // Build insert object - only include reason_for_selling if it exists
    const insertData: any = {
      seller_id: user.id,
      title: data.title,
      description: data.description,
      price: data.price,
      category_id: data.categoryId,
      condition: data.condition,
      images: data.images,
      status: 'pending_moderation',
    };

    // Only add reason_for_selling if provided (and column exists in DB)
    if (data.reasonForSelling && data.reasonForSelling.trim()) {
      insertData.reason_for_selling = data.reasonForSelling.trim();
    }

    try {
      // Move temporary images to permanent product folder if using storage
      // This happens after product is created so we have the productId
      let finalImages = data.images;
      
      // First, create the product to get the productId
      const { data: insertedData, error } = await supabase
        .from('products')
        .insert(insertData)
        .select('id, title, seller_id, status, created_at')
        .single();

      if (error) {
        setError(`${error.message}${error.hint ? ' - ' + error.hint : ''}`);
        setLoading(false);
        return;
      }

      if (!insertedData) {
        setError('Failed to create listing. Please try again.');
        setLoading(false);
        return;
      }

      // Move temporary images to permanent location (if using storage)
      try {
        finalImages = await moveTempImagesToProduct(
          data.images,
          user.id,
          insertedData.id
        );

        // Update product with final image URLs if they changed
        if (JSON.stringify(finalImages) !== JSON.stringify(data.images)) {
          await supabase
            .from('products')
            .update({ images: finalImages })
            .eq('id', insertedData.id);
        }
      } catch (imageError) {
        console.error('Error moving images:', imageError);
        // Continue anyway - images are already in temp location
      }

      // Success! Redirect immediately (no verification query needed)
      setError(null);
      window.location.href = '/dashboard/listings';
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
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
            <p className="mt-1 text-xs text-gray-500">Make it clear and searchable</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              {...register('description')}
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
              placeholder="Describe your item in detail. Include condition, features, usage history, and any defects or issues..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Be honest about the condition to avoid misunderstandings
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Why are you selling this? <span className="text-gray-400">(Optional but helpful)</span>
            </label>
            <textarea
              {...register('reasonForSelling')}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
              placeholder="e.g., Graduating and moving, no longer needed, upgrading to a newer version, duplicate item, etc."
            />
            {errors.reasonForSelling && (
              <p className="mt-1 text-sm text-red-600">{errors.reasonForSelling.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Help buyers understand your motivation - it builds trust!
            </p>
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
                placeholder="0.00"
              />
            </div>
            {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
            <p className="mt-1 text-xs text-gray-500">Set a fair market price</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Condition <span className="text-red-500">*</span>
            </label>
            <select
              {...register('condition')}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white transition-colors"
            >
              <option value="">Select condition</option>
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

      {/* Additional Information Section */}
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
          <Info className="h-5 w-5 mr-2 text-primary-600" />
          Additional Information
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">💡 Pro Tips</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Upload multiple angles for better visibility</li>
              <li>• Include any accessories or original packaging</li>
              <li>• Mention if you're flexible on price</li>
            </ul>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-900 mb-2">✅ Best Practices</h4>
            <ul className="text-sm text-green-800 space-y-1">
              <li>• Respond to messages promptly</li>
              <li>• Keep your listing updated</li>
              <li>• Be honest about condition</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Images Section */}
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
          <Camera className="h-5 w-5 mr-2 text-primary-600" />
          Photos <span className="text-red-500">*</span>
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
                {imageUrls.length > 0
                  ? 'Add more images'
                  : 'Click to upload images'}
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
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 rounded-lg transition-opacity flex items-center justify-center">
                    <span className="text-white text-xs font-semibold opacity-0 group-hover:opacity-100">
                      {idx === 0 ? 'Main Photo' : `Photo ${idx + 1}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {errors.images && (
            <p className="mt-2 text-sm text-red-600">{errors.images.message}</p>
          )}
          <p className="mt-2 text-xs text-gray-500">
            First image will be used as the main photo. Use clear, well-lit images.
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary-600 text-white py-4 rounded-xl font-semibold hover:bg-primary-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg text-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Publishing... Please wait
                </span>
              ) : (
                'Publish Listing'
              )}
            </button>
        <Link
          href="/products"
          className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-colors text-center text-lg"
        >
          Cancel
        </Link>
      </div>
      
      <p className="text-xs text-center text-gray-500 mt-4">
        Your listing will be reviewed before being published. This usually takes a few minutes.
      </p>
    </form>
  );
}
