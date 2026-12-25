
"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  IdentificationIcon,
  CalendarDaysIcon,
  MegaphoneIcon,
  LockClosedIcon,
  AdjustmentsHorizontalIcon,
  PencilIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  CameraIcon,
  PhotoIcon,
  ShieldCheckIcon,
  ClockIcon,
  MapPinIcon,
  EnvelopeIcon,
  PhoneIcon,
  GlobeAltIcon,
  BuildingStorefrontIcon,
  BellIcon,
  KeyIcon,
  ArrowUpRightIcon,
  InformationCircleIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

interface OpeningDay {
  open: string;
  close: string;
  closed: boolean;
}

interface OpeningHours {
  monday: OpeningDay;
  tuesday: OpeningDay;
  wednesday: OpeningDay;
  thursday: OpeningDay;
  friday: OpeningDay;
  saturday: OpeningDay;
  sunday: OpeningDay;
}

interface SalonSettings {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  email: string;
  phoneNumber: string;
  website: string;
  logoUrl: string;
  coverImageUrl: string;
  openingHours: OpeningHours;
  timezone: string;
  currency: string;
  cancellationPolicy: string;
  termsAndConditions: string;
  privacyPolicy: string;
  notificationSettings?: {
    emailNotifications?: boolean;
    bookingReminders?: boolean;
    bookingConfirmations?: boolean;
    marketingEmails?: boolean;
    reviewNotifications?: boolean;
  };
  maxServices?: number | null;
  maxBookingsPerMonth?: number | null;
  subscriptionLevel?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  bookingReminders: boolean;
  bookingConfirmations: boolean;
  marketingEmails: boolean;
  reviewNotifications: boolean;
}

type TabId =
  | "profile"
  | "hours"
  | "notifications"
  | "security"
  | "billing";

/* ------------------------------------------------------------------ */
/* Shared styles                                                      */
/* ------------------------------------------------------------------ */

const inputClass =
  "w-full rounded-xl border border-[#EAE4DB] bg-[#FFFEFC] px-4 py-3 text-sm text-[#493D35] placeholder:text-[#B5AAA0] outline-none transition-all focus:border-[#B58A56] focus:ring-4 focus:ring-[#B58A56]/10 disabled:cursor-not-allowed disabled:bg-[#F5F1EB] disabled:text-[#81766D]";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-[#66584E]";

const cardClass =
  "rounded-2xl border border-[#EAE4DB] bg-white p-5 shadow-[0_3px_14px_rgba(75,55,35,0.035)] sm:p-6";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#987044] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#805D37] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E0D6] bg-white px-4 py-2.5 text-sm font-semibold text-[#66584E] transition-colors hover:bg-[#F9F6F1] disabled:opacity-60";

const days: { id: keyof OpeningHours; label: string }[] = [
  { id: "monday", label: "Monday" },
  { id: "tuesday", label: "Tuesday" },
  { id: "wednesday", label: "Wednesday" },
  { id: "thursday", label: "Thursday" },
  { id: "friday", label: "Friday" },
  { id: "saturday", label: "Saturday" },
  { id: "sunday", label: "Sunday" },
];

const defaultHours: OpeningHours = {
  monday: { open: "09:00", close: "18:00", closed: false },
  tuesday: { open: "09:00", close: "18:00", closed: false },
  wednesday: { open: "09:00", close: "18:00", closed: false },
  thursday: { open: "09:00", close: "18:00", closed: false },
  friday: { open: "09:00", close: "18:00", closed: false },
  saturday: { open: "10:00", close: "17:00", closed: false },
  sunday: { open: "10:00", close: "16:00", closed: true },
};

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function SettingsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [salon, setSalon] = useState<SalonSettings | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>("profile");

  const [editingProfile, setEditingProfile] = useState(false);
  const [editingBilling, setEditingBilling] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [profileForm, setProfileForm] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
    email: "",
    phoneNumber: "",
    website: "",
    logoUrl: "",
    coverImageUrl: "",
  });

  const [profileBackup, setProfileBackup] = useState(profileForm);

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const [hoursForm, setHoursForm] =
    useState<OpeningHours>(defaultHours);

  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>({
      emailNotifications: true,
      bookingReminders: true,
      bookingConfirmations: true,
      marketingEmails: false,
      reviewNotifications: true,
    });

  const [securityForm, setSecurityForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [billingForm, setBillingForm] = useState({
    timezone: "Europe/London",
    cancellationPolicy: "24 hours notice required for full refund",
    termsAndConditions: "",
    privacyPolicy: "",
  });

  const [billingBackup, setBillingBackup] = useState(billingForm);

  /* ---------------------------------------------------------------- */
  /* Helpers                                                          */
  /* ---------------------------------------------------------------- */

  const rewriteSalonImageUrl = (
    url: string | null | undefined
  ): string | null => {
    if (!url) return null;

    if (
      url.startsWith("/api/uploads/salon/") ||
      url.startsWith("data:") ||
      url.startsWith("blob:")
    ) {
      return url;
    }

    const match = url.match(/\/salons\/images\/(.+)$/);

    if (match) {
      return `/api/uploads/salon/${match[1]}`;
    }

    if (url.startsWith("/") && !url.startsWith("//")) {
      return `/api/uploads/salon${url}`;
    }

    return url;
  };

  const getInitials = (name: string) => {
    return (
      name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "S"
    );
  };

  const flashSuccess = (message: string) => {
    setSuccess(message);
    window.setTimeout(() => setSuccess(null), 3500);
  };

  const getErrorMessage = (err: unknown, fallback: string) =>
    err instanceof Error ? err.message : fallback;

  /* ---------------------------------------------------------------- */
  /* Fetch salon data                                                 */
  /* ---------------------------------------------------------------- */



  useEffect(() => {
    const handler = () => {
      setSuccess(null);
      setError(null);
      setSaving(false);
      setUploadingImage(false);
    };

    window.addEventListener("session-expiring", handler);

    return () => {
      window.removeEventListener("session-expiring", handler);
    };
  }, []);

  const fetchSalonData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/login");
        return;
      }

      const salonResponse = await fetch(
        "/api/auth/business/salons/onboarding",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!salonResponse.ok) {
        throw new Error("Failed to fetch salon data");
      }

      const salonData = await salonResponse.json();
      const salonId = salonData.salonId || salonData.id;

      if (!salonId) {
        router.push("/dashboard/setup");
        return;
      }

      const detailsResponse = await fetch(
        `/api/auth/business/salons/${salonId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!detailsResponse.ok) {
        throw new Error("Failed to load salon details");
      }

      const details = await detailsResponse.json();
      const salonDetails = details.data || details;

      setSalon(salonDetails);

      const nextProfile = {
        name: salonDetails.name || "",
        description: salonDetails.description || "",
        address: salonDetails.address || "",
        city: salonDetails.city || "",
        state: salonDetails.state || "",
        country: salonDetails.country || "United Kingdom",
        postalCode: salonDetails.postalCode || "",
        email: salonDetails.email || "",
        phoneNumber: salonDetails.phoneNumber || "",
        website: salonDetails.website || "",
        logoUrl: salonDetails.logoUrl || "",
        coverImageUrl: salonDetails.coverImageUrl || "",
      };

      setProfileForm(nextProfile);
      setProfileBackup(nextProfile);

      setLogoPreview(
        rewriteSalonImageUrl(salonDetails.logoUrl)
      );

      setCoverPreview(
        rewriteSalonImageUrl(salonDetails.coverImageUrl)
      );

      if (salonDetails.openingHours) {
        setHoursForm({
          ...defaultHours,
          ...salonDetails.openingHours,
        });
      }

      if (salonDetails.notificationSettings) {
        setNotificationSettings((previous) => ({
          ...previous,
          ...salonDetails.notificationSettings,
        }));
      }

      const nextBilling = {
        timezone: salonDetails.timezone || "Europe/London",
        cancellationPolicy:
          salonDetails.cancellationPolicy ||
          "24 hours notice required for full refund",
        termsAndConditions: salonDetails.termsAndConditions || "",
        privacyPolicy: salonDetails.privacyPolicy || "",
      };

      setBillingForm(nextBilling);
      setBillingBackup(nextBilling);
    } catch (err) {
      console.error("Error fetching salon data:", err);
      setError(getErrorMessage(err, "Failed to load settings"));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const pending = window.setTimeout(fetchSalonData, 0);
    return () => window.clearTimeout(pending);
  }, [fetchSalonData]);

  /* ---------------------------------------------------------------- */
  /* Image uploads                                                    */
  /* ---------------------------------------------------------------- */

  const uploadSalonImage = async (
    file: File,
    kind: "logo" | "cover"
  ) => {
    if (saving || uploadingImage) return;
    const salonId = salon?.id;

    if (!salonId) {
      setError("Salon not loaded yet");
      return;
    }

    setUploadingImage(true);
    setError(null);

    const localPreview = URL.createObjectURL(file);

    if (kind === "logo") {
      setLogoPreview(localPreview);
    } else {
      setCoverPreview(localPreview);
    }

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);

      const response = await fetch(
        `/api/auth/business/salons/images/${salonId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const responseError = await response
          .json()
          .catch(() => ({}));

        throw new Error(
          responseError.message || "Image upload failed"
        );
      }

      const data = await response.json();
      if (data.saved !== true || data.kind !== kind || typeof data.url !== "string" ||
          !data.url.startsWith("https://")) {
        throw new Error("The image save could not be verified. Refresh your salon.");
      }
      const preview: string = data.url;
      const patch = kind === "logo" ? {logoUrl:preview} : {coverImageUrl:preview};
      if (kind === "logo") setLogoPreview(preview);
      else setCoverPreview(preview);
      setProfileForm(previous => ({...previous,...patch}));
      setProfileBackup(previous => ({...previous,...patch}));
      setSalon(previous => previous ? {...previous,...patch} : previous);
      flashSuccess(kind === "logo" ? "Salon logo saved." : "Cover image saved.");
    } catch (err) {
      if (kind === "logo") {
        setLogoPreview(
          profileForm.logoUrl
            ? rewriteSalonImageUrl(profileForm.logoUrl)
            : null
        );
      } else {
        setCoverPreview(
          profileForm.coverImageUrl
            ? rewriteSalonImageUrl(profileForm.coverImageUrl)
            : null
        );
      }

      setError(getErrorMessage(err, "Image upload failed"));
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploadingImage(false);
    }
  };

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Logo image must be less than 5MB");
      event.target.value = "";
      return;
    }

    await uploadSalonImage(file, "logo");
    event.target.value = "";
  };

  const handleCoverUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Cover image must be less than 10MB");
      event.target.value = "";
      return;
    }

    await uploadSalonImage(file, "cover");
    event.target.value = "";
  };

  const removeLogo = () => {
    setLogoPreview(null);
    setProfileForm((previous) => ({
      ...previous,
      logoUrl: "",
    }));

    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  };

  const removeCover = () => {
    setCoverPreview(null);
    setProfileForm((previous) => ({
      ...previous,
      coverImageUrl: "",
    }));

    if (coverInputRef.current) {
      coverInputRef.current.value = "";
    }
  };

  /* ---------------------------------------------------------------- */
  /* Save profile                                                     */
  /* ---------------------------------------------------------------- */

  const handleProfileSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (uploadingImage || saving) return;
    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) throw new Error("Not authenticated");
      if (!salon?.id) throw new Error("Salon not loaded");

      // An empty value means explicit removal. Never send signed preview URLs.
      const payload: Partial<typeof profileForm> = {...profileForm};
      if (profileForm.logoUrl || !profileBackup.logoUrl) delete payload.logoUrl;
      if (profileForm.coverImageUrl || !profileBackup.coverImageUrl) delete payload.coverImageUrl;
      const response = await fetch(
        `/api/auth/business/salons/${salon.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const responseError = await response
          .json()
          .catch(() => ({}));

        throw new Error(
          responseError.message || "Failed to update profile"
        );
      }

      setProfileBackup(profileForm);
      setEditingProfile(false);
      flashSuccess("Salon profile updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update profile"));
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Save opening hours                                               */
  /* ---------------------------------------------------------------- */

  const handleHoursSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) throw new Error("Not authenticated");
      if (!salon?.id) throw new Error("Salon not loaded");

      const response = await fetch(
        `/api/auth/business/salons/${salon.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            openingHours: hoursForm,
          }),
        }
      );

      if (!response.ok) {
        const responseError = await response
          .json()
          .catch(() => ({}));

        throw new Error(
          responseError.message || "Failed to update opening hours"
        );
      }

      flashSuccess("Opening hours updated successfully.");
    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to update opening hours")
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Save notifications                                               */
  /* ---------------------------------------------------------------- */

  const handleNotificationSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) throw new Error("Not authenticated");
      if (!salon?.id) throw new Error("Salon not loaded");

      const response = await fetch(
        `/api/auth/business/salons/${salon.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            notificationSettings,
          }),
        }
      );

      if (!response.ok) {
        const responseError = await response
          .json()
          .catch(() => ({}));

        throw new Error(
          responseError.message ||
            "Failed to update notification settings"
        );
      }

      flashSuccess("Notification preferences updated.");
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Failed to update notification settings"
        )
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Change password                                                  */
  /* ---------------------------------------------------------------- */

  const handleSecuritySubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSaving(true);
    setError(null);

    if (
      securityForm.newPassword !== securityForm.confirmPassword
    ) {
      setError("Your new passwords do not match.");
      setSaving(false);
      return;
    }

    if (securityForm.newPassword.length < 8) {
      setError("Your new password must be at least 8 characters.");
      setSaving(false);
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) throw new Error("Not authenticated");

      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: securityForm.currentPassword,
          newPassword: securityForm.newPassword,
        }),
      });

      if (!response.ok) {
        const responseError = await response
          .json()
          .catch(() => ({}));

        throw new Error(
          responseError.message || "Failed to change password"
        );
      }

      setSecurityForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      flashSuccess("Your password has been changed.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to change password"));
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Save business settings                                           */
  /* ---------------------------------------------------------------- */

  const handleBillingSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) throw new Error("Not authenticated");
      if (!salon?.id) throw new Error("Salon not loaded");

      const payload = {
        ...billingForm,
        currency: "GBP",
      };

      const response = await fetch(
        `/api/auth/business/salons/${salon.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const responseError = await response
          .json()
          .catch(() => ({}));

        throw new Error(
          responseError.message ||
            "Failed to update business settings"
        );
      }

      setBillingBackup(billingForm);
      setEditingBilling(false);
      flashSuccess("Business settings updated successfully.");
    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to update business settings")
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Tabs                                                             */
  /* ---------------------------------------------------------------- */

  const tabs: {
    id: TabId;
    label: string;
    description: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  }[] = [
    {
      id: "profile",
      label: "Salon profile",
      description: "Public business information",
      icon: IdentificationIcon,
    },
    {
      id: "hours",
      label: "Opening hours",
      description: "Your weekly availability",
      icon: CalendarDaysIcon,
    },
    {
      id: "notifications",
      label: "Notifications",
      description: "Manage your alerts",
      icon: MegaphoneIcon,
    },
    {
      id: "security",
      label: "Security",
      description: "Password and account access",
      icon: LockClosedIcon,
    },
    {
      id: "billing",
      label: "Business settings",
      description: "Policies and preferences",
      icon: AdjustmentsHorizontalIcon,
    },
  ];

  const activeTabDetails = tabs.find(
    (tab) => tab.id === activeTab
  );

  /* ---------------------------------------------------------------- */
  /* Loading                                                          */
  /* ---------------------------------------------------------------- */

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-[3px] border-[#EDE5D9] border-t-[#987044]" />
          <p className="mt-4 text-sm font-medium text-[#8C7E72]">
            Preparing your salon settings...
          </p>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6 pb-10">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#A1835F]">
            <AdjustmentsHorizontalIcon className="h-4 w-4" />
            Workspace
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#493D35] sm:text-3xl">
            Settings
          </h1>

          <p className="mt-1.5 max-w-xl text-sm leading-6 text-[#8B7E73]">
            Manage your salon profile, availability, notifications,
            security and business preferences.
          </p>
        </div>

        {salon && (
          <div className="flex items-center gap-3 self-start rounded-2xl border border-[#EAE4DB] bg-white px-4 py-3 shadow-sm sm:self-auto">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-[#F5EDE2] text-sm font-bold text-[#987044]">
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Salon logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(salon.name || "Salon")
              )}
            </div>

            <div className="min-w-0">
              <p className="max-w-[180px] truncate text-sm font-semibold text-[#493D35]">
                {salon.name || "Your salon"}
              </p>
              <p className="text-xs text-[#9B8E82]">
                Salon workspace
              </p>
            </div>
            <CheckCircleIcon className="h-5 w-5 text-[#8A9B78]" />
          </div>
        )}
      </div>

      {/* Success message */}
      {success && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-xl border border-[#DCE8D5] bg-[#F2F7EF] px-4 py-3"
        >
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#E2EDDC]">
            <CheckIcon className="h-4 w-4 text-[#648054]" />
          </div>
          <p className="flex-1 text-sm font-medium text-[#5D754F]">
            {success}
          </p>
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="text-[#829477] transition-colors hover:text-[#526D43]"
            aria-label="Dismiss success message"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#F0D8D0] bg-[#FFF5F1] px-4 py-3"
        >
          <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#B96E59]" />
          <p className="flex-1 text-sm text-[#9C5544]">{error}</p>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-[#B77B6C] hover:text-[#914B3C]"
            aria-label="Dismiss error message"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Settings layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">

        {/* Navigation */}
        <aside className="space-y-3 lg:sticky lg:top-6">
          <div className="rounded-2xl border border-[#EAE4DB] bg-white p-3 shadow-[0_3px_14px_rgba(75,55,35,0.035)]">
            <p className="px-3 pb-3 pt-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#B0A397]">
              Account preferences
            </p>

            <nav className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setError(null);
                      setSuccess(null);
                    }}
                    className={`group flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left transition-all ${
                      active
                        ? "bg-[#F6F0E7] text-[#805D37]"
                        : "text-[#81756B] hover:bg-[#FAF8F4] hover:text-[#493D35]"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg transition-colors ${
                        active
                          ? "bg-white text-[#987044] shadow-sm"
                          : "bg-[#F8F5F0] text-[#9A8C7E] group-hover:bg-white"
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold sm:text-sm">
                        {tab.label}
                      </p>
                      <p
                        className={`mt-0.5 hidden truncate text-[10px] sm:block ${
                          active
                            ? "text-[#A18461]"
                            : "text-[#B0A59B]"
                        }`}
                      >
                        {tab.description}
                      </p>
                    </div>

                    {active && (
                      <div className="hidden h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#987044] lg:block" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Helpful note */}
          <div className="hidden rounded-2xl border border-[#E9DFD1] bg-[#F8F3EB] p-4 lg:block">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#987044]">
              <InformationCircleIcon className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-[#665442]">
              Keep things up to date
            </p>
            <p className="mt-1.5 text-xs leading-5 text-[#978777]">
              Accurate salon details and opening hours help customers
              find and book your services with confidence.
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 space-y-5">

          {/* Active section heading */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#F4EBDD] text-[#987044]">
              {activeTabDetails &&
                (() => {
                  const Icon = activeTabDetails.icon;
                  return <Icon className="h-5 w-5" />;
                })()}
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#493D35]">
                {activeTabDetails?.label}
              </h2>
              <p className="text-xs text-[#9A8D82]">
                {activeTabDetails?.description}
              </p>
            </div>
          </div>

          {/* ======================================================== */}
          {/* PROFILE                                                  */}
          {/* ======================================================== */}

          {activeTab === "profile" && (
            <form
              onSubmit={handleProfileSubmit}
              className="space-y-5"
            >
              {/* Images */}
              <section className={cardClass}>
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-bold text-[#493D35]">
                      Salon appearance
                    </h3>
                    <p className="mt-1 text-sm text-[#96897E]">
                      Uploads save immediately. To remove an image, select Remove and save your profile.
                    </p>
                  </div>

                  <EditControls
                    editing={editingProfile}
                    onEdit={() => {
                      setProfileBackup(profileForm);
                      setEditingProfile(true);
                    }}
                    onCancel={() => {
                      setProfileForm(profileBackup);
                      setLogoPreview(
                        rewriteSalonImageUrl(profileBackup.logoUrl)
                      );
                      setCoverPreview(
                        rewriteSalonImageUrl(profileBackup.coverImageUrl)
                      );
                      setEditingProfile(false);
                      setError(null);
                    }}
                  />
                </div>

                {/* Cover */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className={labelClass}>Cover image</label>
                    <span className="text-[10px] text-[#A99D91]">
                      Recommended 1200 × 400px
                    </span>
                  </div>

                  <div className="group relative overflow-hidden rounded-2xl border border-[#EAE4DB] bg-[#F7F3ED]">
                    <div className="relative h-40 sm:h-52">
                      {coverPreview ? (
                        <img
                          src={coverPreview}
                          alt="Salon cover"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_at_top,_#F2E7D7,_#F8F4ED_70%)]">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-[#B39A7C] shadow-sm">
                            <PhotoIcon className="h-6 w-6" />
                          </div>
                          <p className="text-sm font-medium text-[#9B8873]">
                            Add a cover image
                          </p>
                          <p className="text-xs text-[#B1A394]">
                            Showcase your salon
                          </p>
                        </div>
                      )}

                      {editingProfile && (
                        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-[#30251E]/45 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => coverInputRef.current?.click()}
                            disabled={uploadingImage}
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#66513B] shadow-lg transition-colors hover:bg-[#F8F3EC] disabled:opacity-50"
                          >
                            <CameraIcon className="h-4 w-4" />
                            {coverPreview ? "Change image" : "Upload image"}
                          </button>

                          {coverPreview && (
                            <button
                              type="button"
                              onClick={removeCover}
                              disabled={uploadingImage}
                              className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-4 py-2.5 text-xs font-semibold text-[#A45D4D] shadow-lg hover:bg-white disabled:opacity-50"
                            >
                              <XMarkIcon className="h-4 w-4" />
                              Remove
                            </button>
                          )}
                        </div>
                      )}

                      {uploadingImage && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#E8DCCB] border-t-[#987044]" />
                        </div>
                      )}
                    </div>
                  </div>

                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    disabled={!editingProfile || uploadingImage}
                    className="hidden"
                  />

                  <p className="mt-2 text-xs text-[#A79A8E]">
                    JPG, PNG or WebP. Maximum file size: 10MB.
                  </p>

                  {editingProfile && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        disabled={uploadingImage}
                        className={secondaryButtonClass}
                      >
                        <CameraIcon className="h-4 w-4" />
                        {coverPreview ? "Change cover" : "Upload cover"}
                      </button>

                      {coverPreview && (
                        <button
                          type="button"
                          onClick={removeCover}
                          disabled={uploadingImage}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#F0DDD7] bg-white px-4 py-2.5 text-sm font-semibold text-[#A76757] hover:bg-[#FFF7F4] disabled:opacity-50"
                        >
                          <XMarkIcon className="h-4 w-4" />
                          Remove
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="my-6 border-t border-[#F0EBE4]" />

                {/* Logo */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative flex h-24 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E9E0D5] bg-[#F6EFE5]">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Salon logo"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-bold tracking-wide text-[#987044]">
                        {getInitials(profileForm.name || "Salon")}
                      </span>
                    )}

                    {uploadingImage && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/75">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#E8DCCB] border-t-[#987044]" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <label className={labelClass}>Salon logo</label>
                    <p className="text-sm leading-6 text-[#96897E]">
                      Your logo appears alongside your salon name and helps
                      customers recognise your business.
                    </p>
                    <p className="mt-1 text-xs text-[#B0A398]">
                      Square image recommended · Maximum 5MB
                    </p>

                    {editingProfile && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => logoInputRef.current?.click()}
                          disabled={uploadingImage}
                          className={secondaryButtonClass}
                        >
                          <CameraIcon className="h-4 w-4" />
                          {logoPreview ? "Change logo" : "Upload logo"}
                        </button>

                        {logoPreview && (
                          <button
                            type="button"
                            onClick={removeLogo}
                            disabled={uploadingImage}
                            className="rounded-xl border border-[#F0DDD7] px-4 py-2.5 text-sm font-semibold text-[#A76757] transition-colors hover:bg-[#FFF7F4] disabled:opacity-50"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  disabled={!editingProfile || uploadingImage}
                  className="hidden"
                />
              </section>

              {/* Salon information */}
              <section className={cardClass}>
                <SectionTitle
                  icon={BuildingStorefrontIcon}
                  title="Salon information"
                  description="The details customers see when they discover your salon."
                  right={
                    <EditControls
                      editing={editingProfile}
                      onEdit={() => {
                        setProfileBackup(profileForm);
                        setEditingProfile(true);
                      }}
                      onCancel={() => {
                        setProfileForm(profileBackup);
                        setLogoPreview(
                          rewriteSalonImageUrl(profileBackup.logoUrl)
                        );
                        setCoverPreview(
                          rewriteSalonImageUrl(profileBackup.coverImageUrl)
                        );
                        setEditingProfile(false);
                        setError(null);
                      }}
                    />
                  }
                />

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Salon name *</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(event) =>
                        setProfileForm({
                          ...profileForm,
                          name: event.target.value,
                        })
                      }
                      disabled={!editingProfile}
                      className={inputClass}
                      required
                      placeholder="Your salon name"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      value={profileForm.description}
                      onChange={(event) =>
                        setProfileForm({
                          ...profileForm,
                          description: event.target.value,
                        })
                      }
                      disabled={!editingProfile}
                      className={`${inputClass} min-h-[110px] resize-y`}
                      rows={4}
                      placeholder="Tell customers about your salon, your services and what makes your business special..."
                    />
                  </div>

                  <div className="border-t border-[#F0EBE4] pt-5">
                    <div className="mb-4 flex items-center gap-2">
                      <MapPinIcon className="h-4 w-4 text-[#A18461]" />
                      <h4 className="text-sm font-bold text-[#66584E]">
                        Salon location
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Street address</label>
                        <input
                          type="text"
                          value={profileForm.address}
                          onChange={(event) =>
                            setProfileForm({
                              ...profileForm,
                              address: event.target.value,
                            })
                          }
                          disabled={!editingProfile}
                          className={inputClass}
                          placeholder="Street address"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>City</label>
                        <input
                          type="text"
                          value={profileForm.city}
                          onChange={(event) =>
                            setProfileForm({
                              ...profileForm,
                              city: event.target.value,
                            })
                          }
                          disabled={!editingProfile}
                          className={inputClass}
                          placeholder="City"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>County / Region</label>
                        <input
                          type="text"
                          value={profileForm.state}
                          onChange={(event) =>
                            setProfileForm({
                              ...profileForm,
                              state: event.target.value,
                            })
                          }
                          disabled={!editingProfile}
                          className={inputClass}
                          placeholder="County or region"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Postcode</label>
                        <input
                          type="text"
                          value={profileForm.postalCode}
                          onChange={(event) =>
                            setProfileForm({
                              ...profileForm,
                              postalCode: event.target.value,
                            })
                          }
                          disabled={!editingProfile}
                          className={inputClass}
                          placeholder="e.g. SW1A 1AA"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Country</label>
                        <input
                          type="text"
                          value={profileForm.country}
                          onChange={(event) =>
                            setProfileForm({
                              ...profileForm,
                              country: event.target.value,
                            })
                          }
                          disabled={!editingProfile}
                          className={inputClass}
                          placeholder="United Kingdom"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-[#F0EBE4] pt-5">
                    <div className="mb-4 flex items-center gap-2">
                      <EnvelopeIcon className="h-4 w-4 text-[#A18461]" />
                      <h4 className="text-sm font-bold text-[#66584E]">
                        Contact information
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Business email</label>
                        <input
                          type="email"
                          value={profileForm.email}
                          onChange={(event) =>
                            setProfileForm({
                              ...profileForm,
                              email: event.target.value,
                            })
                          }
                          disabled={!editingProfile}
                          className={inputClass}
                          placeholder="you@salon.co.uk"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Phone number</label>
                        <input
                          type="tel"
                          value={profileForm.phoneNumber}
                          onChange={(event) =>
                            setProfileForm({
                              ...profileForm,
                              phoneNumber: event.target.value,
                            })
                          }
                          disabled={!editingProfile}
                          className={inputClass}
                          placeholder="07123 456789"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className={labelClass}>Website</label>
                        <div className="relative">
                          <GlobeAltIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99B8D]" />
                          <input
                            type="url"
                            value={profileForm.website}
                            onChange={(event) =>
                              setProfileForm({
                                ...profileForm,
                                website: event.target.value,
                              })
                            }
                            disabled={!editingProfile}
                            className={`${inputClass} pl-10`}
                            placeholder="https://your-salon.co.uk"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {editingProfile && (
                <SaveButton
                  saving={saving || uploadingImage}
                  label="Save salon profile"
                />
              )}
            </form>
          )}

          {/* ======================================================== */}
          {/* OPENING HOURS                                             */}
          {/* ======================================================== */}

          {activeTab === "hours" && (
            <form onSubmit={handleHoursSubmit} className="space-y-5">
              <section className={cardClass}>
                <SectionTitle
                  icon={ClockIcon}
                  title="Weekly opening hours"
                  description="Set the times customers can book appointments at your salon."
                />

                <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#E8E1D5] bg-[#FAF7F1] p-4">
                  <InformationCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#A18461]" />
                  <p className="text-xs leading-5 text-[#8B7C6C]">
                    These hours represent your salon&apos;s general availability.
                    Make sure they reflect the times you can accept appointments.
                  </p>
                </div>

                <div className="space-y-3">
                  {days.map((day) => {
                    const hours = hoursForm[day.id];

                    return (
                      <div
                        key={day.id}
                        className={`rounded-xl border p-4 transition-colors ${
                          hours.closed
                            ? "border-[#EEE9E2] bg-[#FAF9F6]"
                            : "border-[#EAE4DB] bg-white"
                        }`}
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                          <div className="flex min-w-[125px] items-center justify-between sm:justify-start sm:gap-3">
                            <span className="text-sm font-semibold text-[#594C42]">
                              {day.label}
                            </span>

                            {hours.closed && (
                              <span className="rounded-full bg-[#F2E9E2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#A4755F] sm:hidden">
                                Closed
                              </span>
                            )}
                          </div>

                          <label className="flex cursor-pointer items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={hours.closed}
                              onChange={(event) =>
                                setHoursForm((previous) => ({
                                  ...previous,
                                  [day.id]: {
                                    ...previous[day.id],
                                    closed: event.target.checked,
                                  },
                                }))
                              }
                              className="h-4 w-4 rounded border-[#D8CABB] text-[#987044] accent-[#987044] focus:ring-[#987044]/20"
                            />
                            <span className="text-xs font-medium text-[#8B7E73]">
                              Closed
                            </span>
                          </label>

                          {!hours.closed ? (
                            <div className="flex flex-1 flex-wrap items-center gap-3 sm:justify-end">
                              <TimeField
                                label="Opens"
                                value={hours.open}
                                onChange={(value) =>
                                  setHoursForm((previous) => ({
                                    ...previous,
                                    [day.id]: {
                                      ...previous[day.id],
                                      open: value,
                                    },
                                  }))
                                }
                              />

                              <span className="hidden text-xs text-[#B7AA9D] sm:block">
                                to
                              </span>

                              <TimeField
                                label="Closes"
                                value={hours.close}
                                onChange={(value) =>
                                  setHoursForm((previous) => ({
                                    ...previous,
                                    [day.id]: {
                                      ...previous[day.id],
                                      close: value,
                                    },
                                  }))
                                }
                              />
                            </div>
                          ) : (
                            <div className="hidden flex-1 sm:flex sm:justify-end">
                              <span className="rounded-full bg-[#F2E9E2] px-3 py-1.5 text-xs font-semibold text-[#A4755F]">
                                Closed all day
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <SaveButton saving={saving} label="Save opening hours" />
            </form>
          )}

          {/* ======================================================== */}
          {/* NOTIFICATIONS                                             */}
          {/* ======================================================== */}

          {activeTab === "notifications" && (
            <form
              onSubmit={handleNotificationSubmit}
              className="space-y-5"
            >
              <section className={cardClass}>
                <SectionTitle
                  icon={BellIcon}
                  title="Notification preferences"
                  description="Choose which updates and reminders you would like to receive."
                />

                <div className="space-y-3">
                  <NotificationToggle
                    icon={EnvelopeIcon}
                    title="Email notifications"
                    description="Receive important account and salon updates by email."
                    checked={notificationSettings.emailNotifications}
                    onChange={(checked) =>
                      setNotificationSettings((previous) => ({
                        ...previous,
                        emailNotifications: checked,
                      }))
                    }
                  />

                  <NotificationToggle
                    icon={CalendarDaysIcon}
                    title="Booking reminders"
                    description="Receive reminders about upcoming appointments."
                    checked={notificationSettings.bookingReminders}
                    onChange={(checked) =>
                      setNotificationSettings((previous) => ({
                        ...previous,
                        bookingReminders: checked,
                      }))
                    }
                  />

                  <NotificationToggle
                    icon={CheckCircleIcon}
                    title="Booking confirmations"
                    description="Get notified when a customer books an appointment."
                    checked={notificationSettings.bookingConfirmations}
                    onChange={(checked) =>
                      setNotificationSettings((previous) => ({
                        ...previous,
                        bookingConfirmations: checked,
                      }))
                    }
                  />

                  <NotificationToggle
                    icon={MegaphoneIcon}
                    title="Marketing emails"
                    description="Receive product announcements and promotional updates."
                    checked={notificationSettings.marketingEmails}
                    onChange={(checked) =>
                      setNotificationSettings((previous) => ({
                        ...previous,
                        marketingEmails: checked,
                      }))
                    }
                  />

                  <NotificationToggle
                    icon={CheckCircleIcon}
                    title="Review notifications"
                    description="Get notified when customers leave reviews."
                    checked={notificationSettings.reviewNotifications}
                    onChange={(checked) =>
                      setNotificationSettings((previous) => ({
                        ...previous,
                        reviewNotifications: checked,
                      }))
                    }
                  />
                </div>
              </section>

              <div className="rounded-xl border border-[#EAE3D9] bg-[#F9F6F0] p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheckIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#8B9878]" />
                  <div>
                    <p className="text-sm font-semibold text-[#625A4C]">
                      Your preferences matter
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#978B7C]">
                      Changing these preferences updates your salon&apos;s
                      notification settings. Some essential account-related
                      communications may still be sent.
                    </p>
                  </div>
                </div>
              </div>

              <SaveButton
                saving={saving}
                label="Save notification preferences"
              />
            </form>
          )}

          {/* ======================================================== */}
          {/* SECURITY                                                  */}
          {/* ======================================================== */}

          {activeTab === "security" && (
            <form onSubmit={handleSecuritySubmit} className="space-y-5">
              <section className={cardClass}>
                <SectionTitle
                  icon={KeyIcon}
                  title="Change your password"
                  description="Keep your salon account secure by using a strong password."
                />

                <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#E8E1D5] bg-[#FAF7F1] p-4">
                  <ShieldCheckIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#8A9977]" />
                  <div>
                    <p className="text-sm font-semibold text-[#625A4C]">
                      Password security
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#978B7C]">
                      Choose a password that is difficult to guess and
                      that you do not use for other accounts.
                    </p>
                  </div>
                </div>

                <div className="max-w-xl space-y-5">
                  <div>
                    <label className={labelClass}>
                      Current password
                    </label>
                    <input
                      type="password"
                      autoComplete="current-password"
                      value={securityForm.currentPassword}
                      onChange={(event) =>
                        setSecurityForm({
                          ...securityForm,
                          currentPassword: event.target.value,
                        })
                      }
                      className={inputClass}
                      required
                      placeholder="Enter your current password"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>New password</label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={securityForm.newPassword}
                      onChange={(event) =>
                        setSecurityForm({
                          ...securityForm,
                          newPassword: event.target.value,
                        })
                      }
                      className={inputClass}
                      required
                      minLength={8}
                      placeholder="Enter your new password"
                    />
                    <p className="mt-1.5 text-xs text-[#A99C90]">
                      Must contain at least 8 characters.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Confirm new password
                    </label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={securityForm.confirmPassword}
                      onChange={(event) =>
                        setSecurityForm({
                          ...securityForm,
                          confirmPassword: event.target.value,
                        })
                      }
                      className={inputClass}
                      required
                      minLength={8}
                      placeholder="Enter your new password again"
                    />

                    {securityForm.confirmPassword.length > 0 && (
                      <p
                        className={`mt-1.5 text-xs ${
                          securityForm.newPassword ===
                          securityForm.confirmPassword
                            ? "text-[#728866]"
                            : "text-[#B66E5B]"
                        }`}
                      >
                        {securityForm.newPassword ===
                        securityForm.confirmPassword
                          ? "Passwords match"
                          : "Passwords do not match"}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              <SaveButton
                saving={saving}
                label="Update password"
              />
            </form>
          )}

          {/* ======================================================== */}
          {/* BUSINESS SETTINGS                                         */}
          {/* ======================================================== */}

          {activeTab === "billing" && (
            <form onSubmit={handleBillingSubmit} className="space-y-5">
              {/* Plan limits */}
              <section className={cardClass}>
                <SectionTitle
                  icon={ShieldCheckIcon}
                  title="Your subscription limits"
                  description="An overview of the limits included in your current plan."
                />

                <div className="rounded-2xl border border-[#E8DFD1] bg-[#FAF6EF] p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A18A6B]">
                        Current plan
                      </p>
                      <p className="mt-1 text-lg font-bold capitalize text-[#594A3B]">
                        {salon?.subscriptionLevel || "Your plan"}
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#987044] shadow-sm">
                      <ShieldCheckIcon className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <PlanLimit
                      label="Services"
                      value={
                        salon?.maxServices == null
                          ? "—"
                          : salon.maxServices === 0
                            ? "Unlimited"
                            : String(salon.maxServices)
                      }
                    />

                    <PlanLimit
                      label="Bookings per month"
                      value={
                        salon?.maxBookingsPerMonth == null
                          ? "—"
                          : salon.maxBookingsPerMonth === 0
                            ? "Unlimited"
                            : String(salon.maxBookingsPerMonth)
                      }
                    />
                  </div>

                  <div className="mt-4 flex flex-col gap-2 border-t border-[#E8DFD1] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-[#958574]">
                      Limits are managed by your subscription plan.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        router.push("/dashboard/subscription")
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#987044] transition-colors hover:text-[#76522D]"
                    >
                      View subscription
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Business preferences */}
              <section className={cardClass}>
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <SectionTitle
                    icon={BuildingStorefrontIcon}
                    title="Business preferences"
                    description="Configure your timezone, currency and booking policies."
                  />

                  <EditControls
                    editing={editingBilling}
                    onEdit={() => {
                      setBillingBackup(billingForm);
                      setEditingBilling(true);
                    }}
                    onCancel={() => {
                      setBillingForm(billingBackup);
                      setEditingBilling(false);
                      setError(null);
                    }}
                  />
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Time zone</label>
                    <select
                      value={billingForm.timezone}
                      onChange={(event) =>
                        setBillingForm({
                          ...billingForm,
                          timezone: event.target.value,
                        })
                      }
                      disabled={!editingBilling}
                      className={inputClass}
                    >
                      <option value="Europe/London">
                        GMT / BST (London)
                      </option>
                      <option value="Europe/Paris">
                        CET / CEST (Paris)
                      </option>
                      <option value="America/New_York">
                        EST / EDT (New York)
                      </option>
                      <option value="America/Los_Angeles">
                        PST / PDT (Los Angeles)
                      </option>
                      <option value="Asia/Dubai">
                        GST (Dubai)
                      </option>
                      <option value="Asia/Tokyo">
                        JST (Tokyo)
                      </option>
                      <option value="Australia/Sydney">
                        AEDT / AEST (Sydney)
                      </option>
                    </select>
                    <p className="mt-1.5 text-xs text-[#A99C90]">
                      Used when displaying appointment times.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>Currency</label>
                    <input
                      type="text"
                      value="GBP (£)"
                      disabled
                      className={inputClass}
                    />
                    <p className="mt-1.5 text-xs text-[#A99C90]">
                      KrownBraids currently operates in the UK.
                    </p>
                  </div>

                  <div className="border-t border-[#F0EBE4] pt-5">
                    <div className="mb-4 flex items-center gap-2">
                      <CalendarDaysIcon className="h-4 w-4 text-[#A18461]" />
                      <h4 className="text-sm font-bold text-[#66584E]">
                        Booking policies
                      </h4>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className={labelClass}>
                          Cancellation policy
                        </label>
                        <textarea
                          value={billingForm.cancellationPolicy}
                          onChange={(event) =>
                            setBillingForm({
                              ...billingForm,
                              cancellationPolicy: event.target.value,
                            })
                          }
                          disabled={!editingBilling}
                          className={`${inputClass} min-h-[90px] resize-y`}
                          rows={3}
                          placeholder="Describe your cancellation policy..."
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Terms and conditions
                        </label>
                        <textarea
                          value={billingForm.termsAndConditions}
                          onChange={(event) =>
                            setBillingForm({
                              ...billingForm,
                              termsAndConditions: event.target.value,
                            })
                          }
                          disabled={!editingBilling}
                          className={`${inputClass} min-h-[120px] resize-y`}
                          rows={4}
                          placeholder="Enter your salon's terms and conditions..."
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Privacy policy
                        </label>
                        <textarea
                          value={billingForm.privacyPolicy}
                          onChange={(event) =>
                            setBillingForm({
                              ...billingForm,
                              privacyPolicy: event.target.value,
                            })
                          }
                          disabled={!editingBilling}
                          className={`${inputClass} min-h-[120px] resize-y`}
                          rows={4}
                          placeholder="Enter your salon's privacy policy..."
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {editingBilling && (
                <SaveButton
                  saving={saving}
                  label="Save business settings"
                />
              )}
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reusable section heading                                           */
/* ------------------------------------------------------------------ */

function SectionTitle({
  icon: Icon,
  title,
  description,
  right,
}: {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <div className="hidden h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[#F8F3EC] text-[#A18461] sm:flex">
          <Icon className="h-[18px] w-[18px]" />
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-[#493D35]">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-[#978A7F]">
            {description}
          </p>
        </div>
      </div>

      {right}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Edit / cancel controls                                             */
/* ------------------------------------------------------------------ */

function EditControls({
  editing,
  onEdit,
  onCancel,
}: {
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
}) {
  return editing ? (
    <button
      type="button"
      onClick={onCancel}
      className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-[#EAE4DB] bg-white px-3 py-2 text-xs font-semibold text-[#81756B] transition-colors hover:bg-[#F9F6F1]"
    >
      <XMarkIcon className="h-3.5 w-3.5" />
      Cancel
    </button>
  ) : (
    <button
      type="button"
      onClick={onEdit}
      className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-[#E8DFD2] bg-[#FAF7F1] px-3 py-2 text-xs font-semibold text-[#8A6944] transition-colors hover:border-[#D9C7AE] hover:bg-[#F4EDE2]"
    >
      <PencilIcon className="h-3.5 w-3.5" />
      Edit
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Time field                                                         */
/* ------------------------------------------------------------------ */

function TimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-medium text-[#A09387]">
        {label}
      </label>
      <input
        type="time"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border border-[#EAE4DB] bg-[#FFFEFC] px-2.5 py-2 text-xs font-semibold text-[#594C42] outline-none transition-colors focus:border-[#B58A56] [color-scheme:light]"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Notification toggle                                                */
/* ------------------------------------------------------------------ */


function NotificationToggle({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div
      className={`group flex items-center gap-3 rounded-2xl border p-4 transition-all duration-200 sm:gap-4 ${
        checked
          ? "border-[#DCDCCB] bg-[#FAFBF7]"
          : "border-[#EEE8DF] bg-[#FFFEFC] hover:border-[#E5D9C9] hover:bg-[#FCFAF6]"
      }`}
    >
      {/* Icon */}
      <div
        className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl transition-colors ${
          checked
            ? "bg-[#E9EEDF] text-[#778966]"
            : "bg-[#F7F1E8] text-[#A18461]"
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>

      {/* Text */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-[#594C42]">
            {title}
          </p>

          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] ${
              checked
                ? "bg-[#E8EFDF] text-[#71835F]"
                : "bg-[#F1ECE6] text-[#A09588]"
            }`}
          >
            {checked ? "Enabled" : "Disabled"}
          </span>
        </div>

        <p className="mt-1 text-xs leading-5 text-[#96897E]">
          {description}
        </p>
      </div>

      {/* Switch */}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={`${title}: ${checked ? "enabled" : "disabled"}`}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 flex-shrink-0 items-center rounded-full p-1 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#987044]/15 ${
          checked
            ? "bg-[#899777]"
            : "bg-[#D8D0C6] hover:bg-[#C9BFB3]"
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-white shadow-[0_2px_5px_rgba(0,0,0,0.15)] transition-transform duration-200 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}


/* ------------------------------------------------------------------ */
/* Plan limit                                                         */
/* ------------------------------------------------------------------ */

function PlanLimit({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[#EAE1D5] bg-white p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#A39482]">
        {label}
      </p>
      <p className="mt-2 text-xl font-bold text-[#594A3B]">
        {value}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Save button                                                        */
/* ------------------------------------------------------------------ */

function SaveButton({
  saving,
  label,
}: {
  saving: boolean;
  label: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#EAE4DB] bg-white p-4 shadow-[0_3px_14px_rgba(75,55,35,0.035)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-xs text-[#A09387]">
        Remember to save your changes before leaving this section.
      </p>

      <button
        type="submit"
        disabled={saving}
        className={primaryButtonClass}
      >
        {saving ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Saving changes...
          </>
        ) : (
          <>
            <CheckCircleIcon className="h-4 w-4" />
            {label}
          </>
        )}
      </button>
    </div>
  );
}
