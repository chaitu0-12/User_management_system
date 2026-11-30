// src/pages/Register.jsx
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  User, Mail, Lock, Phone, Calendar, Globe, MapPin,
  Heart, Image, FileCheck, AlertCircle, CheckCircle2, Upload, RotateCcw, Eye, EyeOff,
} from 'lucide-react';
import { createUser, getUser, updateUser } from '../services/api';
import { useLocation, useNavigate } from 'react-router-dom';

const HOBBIES = ['Reading', 'Traveling', 'Gaming', 'Cooking', 'Sports', 'Music', 'Photography', 'Gardening'];

// Build schema
const buildSchema = (isEdit) =>
  yup.object({
    fullName: yup.string().required('Full name is required').trim(),
    email: yup.string().email('Invalid email address').required('Email is required'),
    ...(isEdit
      ? {}
      : {
          password: yup
            .string()
            .required('Password is required')
            .min(8, 'At least 8 characters')
            .matches(/[A-Z]/, 'One uppercase letter required')
            .matches(/[a-z]/, 'One lowercase letter required')
            .matches(/[0-9]/, 'One number required')
            .matches(/[^a-zA-Z0-9]/, 'One special character required'),
          confirmPassword: yup
            .string()
            .oneOf([yup.ref('password')], 'Passwords do not match')
            .required('Please confirm your password'),
        }),
    mobile: yup.string().required('Mobile is required').matches(/^\+?[0-9]{7,15}$/, 'Invalid phone number'),
    age: yup.number().typeError('Enter a valid age').required('Age is required').min(13, 'Min age is 13').max(120, 'Max age is 120'),
    dob: yup.date().typeError('Invalid date').required('Date of birth is required'),
    gender: yup.string().required('Select a gender').oneOf(['Male', 'Female', 'Other']),
    country: yup.string().required('Country is required').trim(),
    state: yup.string().required('State / Province is required').trim(),
    hobbies: yup.array().of(yup.string()).min(1, 'Select at least one hobby'),
    address: yup.string().trim(),
    terms: yup.boolean().oneOf([true], 'You must accept the terms'),
    profileImage: yup
      .mixed()
      .test('fileSize', 'Image must be ≤ 2 MB', (v) => !v?.length || v[0].size <= 2 * 1024 * 1024)
      .test('fileType', 'Only JPEG, PNG, WebP allowed', (v) =>
        !v?.length || ['image/jpeg', 'image/png', 'image/webp'].includes(v[0].type)
      ),
  });

// Field wrapper
const FormField = ({ label, error, children, required }) => (
  <div>
    <label className="label">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error && (
      <p className="error-msg">
        <AlertCircle size={12} /> {error}
      </p>
    )}
  </div>
);

const Register = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const editId = new URLSearchParams(location.search).get('edit');
  const isEdit = Boolean(editId);

  const [imagePreview, setImagePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(buildSchema(isEdit)),
    mode: 'onBlur',
  });

  // Prefill on edit
  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const { data } = await getUser(editId);
        ['fullName', 'email', 'mobile', 'age', 'gender', 'country', 'state', 'address', 'hobbies'].forEach((f) =>
          setValue(f, data[f])
        );
        if (data.dob) setValue('dob', new Date(data.dob).toISOString().split('T')[0]);
        setValue('terms', true);
        if (data.profilePicture)
          setImagePreview(`${import.meta.env.VITE_API_URL}${data.profilePicture}`);
      } catch {
        setServerError('Failed to load user data.');
      }
    })();
  }, [editId, isEdit, setValue]);

  const { onChange: onImageRegisterChange, ...imageRegister } = register('profileImage');

  // Image preview
  const handleImageChange = (e) => {
    onImageRegisterChange(e);
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    setServerError('');
    setSuccessMsg('');
    const fd = new FormData();
    const skip = ['confirmPassword', 'profileImage'];
    Object.entries(data).forEach(([k, v]) => {
      if (skip.includes(k)) return;
      if (k === 'hobbies') {
        (Array.isArray(v) ? v : [v]).forEach((h) => fd.append('hobbies', h));
      } else if (k === 'terms') {
        fd.append('termsAccepted', v ? 'true' : 'false');
      } else if (k === 'dob') {
        const formattedDob = v instanceof Date ? v.toISOString().split('T')[0] : v;
        fd.append('dob', formattedDob);
      } else if (v !== undefined && v !== null) {
        fd.append(k, v);
      }
    });
    if (data.profileImage?.length) fd.append('profilePicture', data.profileImage[0]);

    try {
      if (isEdit) {
        await updateUser(editId, fd);
        setSuccessMsg('User updated successfully!');
      } else {
        await createUser(fd);
        setSuccessMsg('User registered successfully!');
        reset();
        setImagePreview(null);
      }
      setTimeout(() => navigate('/users'), 1200);
    } catch (err) {
      const resData = err.response?.data;
      if (Array.isArray(resData?.errors) && resData.errors.length > 0) {
        setServerError(resData.errors.map((e) => e.msg || e).join(', '));
      } else {
        setServerError(resData?.message || 'An error occurred. Please try again.');
      }
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Page card */}
      <div className="card p-6 md:p-8">
        {/* Title */}
        <div className="flex items-center gap-3 mb-7">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
            <User size={20} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {isEdit ? 'Edit User' : 'Register New User'}
            </h2>
            <p className="text-sm text-slate-500">
              {isEdit ? 'Update the details below' : 'Fill in all required fields to create an account'}
            </p>
          </div>
        </div>

        {/* Success / Error banners */}
        {successMsg && (
          <div className="mb-5 flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg px-4 py-3 text-sm">
            <CheckCircle2 size={16} /> {successMsg}
          </div>
        )}
        {serverError && (
          <div className="mb-5 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            <AlertCircle size={16} /> {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* ── Section: Personal Info ── */}
          <SectionTitle icon={User} label="Personal Information" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <FormField label="Full Name" error={errors.fullName?.message} required>
              <div className="relative">
                <User size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="John Doe"
                  {...register('fullName')}
                  className={`input-field pl-9 ${errors.fullName ? 'input-error' : ''}`}
                />
              </div>
            </FormField>

            <FormField label="Email Address" error={errors.email?.message} required>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  placeholder="john@example.com"
                  disabled={isEdit}
                  {...register('email')}
                  className={`input-field pl-9 ${errors.email ? 'input-error' : ''} ${isEdit ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : ''}`}
                />
              </div>
            </FormField>
          </div>

          {/* ── Passwords (register only) ── */}
          {!isEdit && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <FormField label="Password" error={errors.password?.message} required>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min 8 chars, A-z, 0-9, symbol"
                      {...register('password')}
                      className={`input-field pl-9 pr-9 ${errors.password ? 'input-error' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </FormField>

                <FormField label="Confirm Password" error={errors.confirmPassword?.message} required>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      {...register('confirmPassword')}
                      className={`input-field pl-9 pr-9 ${errors.confirmPassword ? 'input-error' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </FormField>
              </div>
            </>
          )}

          {/* ── Section: Contact Info ── */}
          <SectionTitle icon={Phone} label="Contact & Identity" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <FormField label="Mobile Number" error={errors.mobile?.message} required>
              <div className="relative">
                <Phone size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="tel"
                  placeholder="+1234567890"
                  {...register('mobile')}
                  className={`input-field pl-9 ${errors.mobile ? 'input-error' : ''}`}
                />
              </div>
            </FormField>

            <FormField label="Age" error={errors.age?.message} required>
              <input
                type="number"
                placeholder="e.g. 25"
                min={13}
                max={120}
                {...register('age')}
                className={`input-field ${errors.age ? 'input-error' : ''}`}
              />
            </FormField>

            <FormField label="Date of Birth" error={errors.dob?.message} required>
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="date"
                  {...register('dob')}
                  className={`input-field pl-9 ${errors.dob ? 'input-error' : ''}`}
                />
              </div>
            </FormField>

            <FormField label="Gender" error={errors.gender?.message} required>
              <select
                {...register('gender')}
                className={`input-field ${errors.gender ? 'input-error' : ''}`}
              >
                <option value="">Select gender</option>
                {['Male', 'Female', 'Other'].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Country" error={errors.country?.message} required>
              <div className="relative">
                <Globe size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. India"
                  {...register('country')}
                  className={`input-field pl-9 ${errors.country ? 'input-error' : ''}`}
                />
              </div>
            </FormField>

            <FormField label="State / Province" error={errors.state?.message} required>
              <div className="relative">
                <MapPin size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. Maharashtra"
                  {...register('state')}
                  className={`input-field pl-9 ${errors.state ? 'input-error' : ''}`}
                />
              </div>
            </FormField>
          </div>

          {/* ── Section: Hobbies ── */}
          <SectionTitle icon={Heart} label="Hobbies & Interests" />
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {HOBBIES.map((hobby) => {
                const values = watch('hobbies') || [];
                const checked = values.includes(hobby);
                return (
                  <label
                    key={hobby}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border cursor-pointer select-none transition
                      ${checked
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-indigo-400 hover:text-indigo-600'
                      }`}
                  >
                    <input
                      type="checkbox"
                      value={hobby}
                      {...register('hobbies')}
                      className="sr-only"
                    />
                    {hobby}
                  </label>
                );
              })}
            </div>
            {errors.hobbies && (
              <p className="error-msg mt-2">
                <AlertCircle size={12} /> {errors.hobbies.message}
              </p>
            )}
          </div>

          {/* ── Section: Address ── */}
          <SectionTitle icon={MapPin} label="Address (Optional)" />
          <div className="mb-6">
            <textarea
              rows={2}
              placeholder="Street, city, zip code..."
              {...register('address')}
              className="input-field resize-none"
            />
          </div>

          {/* ── Section: Profile Image ── */}
          <SectionTitle icon={Image} label="Profile Picture (Optional)" />
          <div className="mb-6">
            <div className="flex items-start gap-4">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-20 h-20 rounded-xl object-cover border border-slate-200 shadow-sm flex-shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center flex-shrink-0">
                  <Upload size={22} className="text-slate-400" />
                </div>
              )}
              <div className="flex-1">
                <label className="btn-secondary cursor-pointer inline-flex">
                  <Upload size={14} /> {imagePreview ? 'Change Image' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    {...imageRegister}
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>
                <p className="text-xs text-slate-400 mt-2">JPEG, PNG or WebP, max 2 MB</p>
                {errors.profileImage && (
                  <p className="error-msg mt-1">
                    <AlertCircle size={12} /> {errors.profileImage.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ── Terms ── */}
          <div className="mb-6">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('terms')}
                className="mt-0.5 w-4 h-4 accent-indigo-600 cursor-pointer flex-shrink-0"
              />
              <span className="text-sm text-slate-600">
                I agree to the{' '}
                <span className="text-indigo-600 font-medium cursor-pointer hover:underline">
                  Terms & Conditions
                </span>{' '}
                and{' '}
                <span className="text-indigo-600 font-medium cursor-pointer hover:underline">
                  Privacy Policy
                </span>
                .
              </span>
            </label>
            {errors.terms && (
              <p className="error-msg mt-1 ml-7">
                <AlertCircle size={12} /> {errors.terms.message}
              </p>
            )}
          </div>

          {/* ── Buttons ── */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  {isEdit ? 'Updating...' : 'Registering...'}
                </>
              ) : (
                <>
                  <FileCheck size={16} />
                  {isEdit ? 'Update User' : 'Register User'}
                </>
              )}
            </button>
            <button
              type="button"
              className="btn-secondary sm:w-auto"
              onClick={() => {
                reset();
                setImagePreview(null);
                setServerError('');
                setSuccessMsg('');
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Section divider
const SectionTitle = ({ icon: Icon, label }) => (
  <div className="flex items-center gap-2 mb-4">
    <div className="w-7 h-7 bg-indigo-50 rounded-lg flex items-center justify-center">
      <Icon size={14} className="text-indigo-600" />
    </div>
    <p className="text-sm font-semibold text-slate-700">{label}</p>
    <div className="flex-1 h-px bg-slate-100 ml-1" />
  </div>
);

export default Register;
