"use client"

import React, { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'

export default function ProfileSettings() {
  const { user, token, setUser } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [localProfileImage, setLocalProfileImage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      if (!token) return setLoading(false);
      apiClient.setToken(token);
      try {
        const res = await apiClient.getProfile();
        if (res.success && res.data) {
          setProfile(res.data);
          const { name, email, phone, address } = res.data as any;
          setForm({ name: name || '', email: email || '', password: '', phone: phone || '', address: address || '' });
          // Also update the user context if it's out of sync
          if (setUser) {
            setUser(res.data as any);
          }
        } else {
          toast({ title: 'Error', description: res.error || 'Failed to load profile', variant: 'destructive' });
        }
      } catch (error) {
        toast({ title: 'Error', description: 'An unexpected error occurred.', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, setUser, toast]);

  // Load profile image from localStorage on component mount
  useEffect(() => {
    const savedImage = localStorage.getItem(`admin_profile_image_${user?.id}`);
    if (savedImage) {
      setLocalProfileImage(savedImage);
    }
  }, [user?.id]);

  const handleChange = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }));

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast({ title: 'Error', description: 'Please select an image file', variant: 'destructive' });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: 'Error', description: 'Image size should be less than 5MB', variant: 'destructive' });
        return;
      }

      const localPreviewUrl = URL.createObjectURL(file);
      
      // Save to localStorage immediately
      if (user?.id) {
        localStorage.setItem(`admin_profile_image_${user.id}`, localPreviewUrl);
        setLocalProfileImage(localPreviewUrl);
      }
      
      // Immediately update the auth state to show the preview everywhere
      if (user && setUser) {
        setUser({ ...user, profile_image: localPreviewUrl });
      }
      setAvatarFile(file); // Keep track of the file to be uploaded on save
    }
  };

  const handleSave = async () => {
    setLoading(true);
    apiClient.setToken(token || '');

    // Step 1: Save profile fields (name, email, etc.)
    const profileUpdateData = { ...form };
    if (!profileUpdateData.password) {
      delete (profileUpdateData as any).password;
    }
    
    try {
      const res = await apiClient.updateProfile(profileUpdateData);
      if (!res.success) {
        toast({ title: 'Error', description: res.error || 'Failed to update profile', variant: 'destructive' });
        setLoading(false);
        return;
      }
      
      if (res.data && setUser) {
        setUser(res.data as any);
      }
      toast({ title: 'Saved', description: 'Profile details updated successfully.' });

      // Step 2: If a new avatar was selected, upload it now
      if (avatarFile) {
        const uploadRes = await apiClient.uploadProfileAvatar(avatarFile);
        if (uploadRes.success && uploadRes.data) {
          if (setUser) {
            // The server response from upload should contain the full user object with the new URL
            setUser(uploadRes.data as any);
          }
          toast({ title: 'Avatar Uploaded', description: 'Your profile picture has been saved.' });
        } else {
          toast({ title: 'Upload Failed', description: uploadRes.error || 'Failed to upload new avatar.', variant: 'destructive' });
        }
      }
    } catch (error) {
      toast({ title: 'Error', description: 'An unexpected error occurred.', variant: 'destructive' });
    } finally {
      setLoading(false);
      setAvatarFile(null); // Reset avatar file state
    }
  };

  if (!user) return <div className="p-4">{loading ? 'Loading...' : 'No profile data'}</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Personal Information</h2>

        <div className="mb-3">
          <div className="flex items-center gap-4">
            <div className="relative inline-block">
              <img 
                src={getImageSrc(user?.profile_image, localProfileImage)} 
                alt="avatar" 
                className="h-20 w-20 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700" 
              />
              {avatarFile && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs text-center">Preview</span>
                </div>
              )}
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">{user?.name || 'Admin User'}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email || 'admin@school.edu'}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Name</label>
            <input 
              value={form.name} 
              onChange={e => handleChange('name', e.target.value)} 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white" 
              placeholder="Enter your full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input 
              type="email"
              value={form.email} 
              onChange={e => handleChange('email', e.target.value)} 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white" 
              placeholder="Enter your email address"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password (leave blank to keep)</label>
            <input 
              type="password" 
              value={form.password} 
              onChange={e => handleChange('password', e.target.value)} 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white" 
              placeholder="Enter new password"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone</label>
            <input 
              value={form.phone} 
              onChange={e => handleChange('phone', e.target.value)} 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white" 
              placeholder="Enter your phone number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address</label>
            <textarea 
              value={form.address} 
              onChange={e => handleChange('address', e.target.value)} 
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white" 
              placeholder="Enter your address"
            />
          </div>

          <hr className="my-6" />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Change profile picture</label>
            <div className="mt-1 flex items-center space-x-4">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange} 
                className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900 dark:file:text-blue-300"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Supports: JPG, PNG, GIF (Max: 5MB)
              </p>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button 
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" 
              onClick={handleSave} 
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button 
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors" 
              onClick={() => { 
                if (profile) {
                  setForm({ name: profile.name || '', email: profile.email || '', password: '', phone: profile.phone || '', address: profile.address || '' }) 
                }
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function getImageSrc(imagePath?: string | null, localImage?: string | null) {
  // First priority: localStorage image
  if (localImage) return localImage;
  
  // Second priority: server image
  if (imagePath) {
    if (imagePath.startsWith('http') || imagePath.startsWith('blob:')) return imagePath;
    if (imagePath.startsWith('/uploads/')) {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL.slice(0, -4) : API_BASE_URL;
      return `${baseUrl}${imagePath}`;
    }
    return imagePath;
  }
  
  // Fallback to placeholder
  return '/placeholder-user.jpg';
}
