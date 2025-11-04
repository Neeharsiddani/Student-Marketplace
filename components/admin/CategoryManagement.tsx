'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plus, Trash2 } from 'lucide-react';

export function CategoryManagement() {
  const supabase = createClient();
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string; icon: string | null }>>([]);
  const [newCategory, setNewCategory] = useState({ name: '', icon: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const { data } = await supabase.from('categories').select('*').order('name');
    if (data) setCategories(data);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const slug = newCategory.name.toLowerCase().replace(/\s+/g, '-');
    const { error } = await supabase.from('categories').insert({
      name: newCategory.name,
      slug,
      icon: newCategory.icon || null,
    });

    if (!error) {
      setNewCategory({ name: '', icon: '' });
      loadCategories();
    }
    setLoading(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    
    await supabase.from('categories').delete().eq('id', id);
    loadCategories();
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-6">Category Management</h2>

      <form onSubmit={handleAddCategory} className="mb-6 flex gap-2">
        <input
          type="text"
          value={newCategory.name}
          onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
          placeholder="Category name"
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-800 bg-white"
          required
        />
        <input
          type="text"
          value={newCategory.icon}
          onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
          placeholder="Icon emoji"
          className="w-24 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-800 bg-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Add</span>
        </button>
      </form>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="border border-gray-200 rounded-lg p-4 flex items-center justify-between"
          >
            <div className="flex items-center space-x-2">
              {cat.icon && <span className="text-2xl">{cat.icon}</span>}
              <span className="font-medium">{cat.name}</span>
            </div>
            <button
              onClick={() => handleDeleteCategory(cat.id)}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
