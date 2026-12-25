"use client";

import {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useServiceContext } from "@/app/context/ServiceContext";

import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon,
  XMarkIcon,
  ClockIcon,
  CurrencyPoundIcon,
  TagIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  AdjustmentsHorizontalIcon,
  ArrowPathIcon,
  PhotoIcon,
  BoltIcon,
  CalendarDaysIcon,
  StarIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface Service {
  id: string;
  salonId: string;
  name: string;
  description: string;
  amount: number;
  durationMinutes: number;
  category: string;
  isActive: boolean;
  termsAndConditions: string;
  tags: string[];
  availability: string;
  isFeatured: boolean;
  requiresBooking: boolean;
  quantity: number;
  serviceImages: string[];
  createdAt: string;
  updatedAt: string;
}

interface Category {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

interface ServiceFormData {
  name: string;
  description: string;
  amount: number | string;
  durationMinutes: number;
  category: string;
  isActive: boolean;
  termsAndConditions: string;
  tags: string;
  availability: string;
  isFeatured: boolean;
  requiresBooking: boolean;
  images: File[];
}

interface SalonData {
  id: number;
  name: string;
  email: string;
  maxServices?: number | null;
  maxBookingsPerMonth?: number | null;
}

type FilterStatus = "all" | "active" | "inactive";
type SortBy = "name" | "amount" | "durationMinutes" | "createdAt";

const EMPTY_FORM: ServiceFormData = {
  name: "",
  description: "",
  amount: "",
  durationMinutes: 30,
  category: "",
  isActive: true,
  termsAndConditions: "",
  tags: "",
  availability: "Available",
  isFeatured: false,
  requiresBooking: true,
  images: [],
};

/* -------------------------------------------------------------------------- */
/* Service card colour themes                                                 */
/* -------------------------------------------------------------------------- */

const SERVICE_CARD_THEMES = [
  {
    name: "peach",
    background: "bg-[#F8E4D3]",
    border: "border-[#EFC9AE]",
    accent: "bg-[#EFA77F]",
    accentText: "text-[#80543D]",
    text: "text-[#684936]",
    muted: "text-[#92715C]",
    soft: "bg-[#FBEDE3]",
    panel: "bg-[#FFF8F3]",
    panelBorder: "border-[#F0D9C9]",
    icon: "bg-[#F9E7DA] text-[#A66A4E]",
    divider: "border-[#EBCDB9]",
    tag: "border-[#EBCDB9] bg-[#FFF8F3] text-[#805C46]",
  },
  {
    name: "sage",
    background: "bg-[#E8EBDD]",
    border: "border-[#CFD9C5]",
    accent: "bg-[#A8B99D]",
    accentText: "text-[#53654B]",
    text: "text-[#45533D]",
    muted: "text-[#78846E]",
    soft: "bg-[#F1F4EC]",
    panel: "bg-[#FAFCF8]",
    panelBorder: "border-[#D8E0D1]",
    icon: "bg-[#E7EFE2] text-[#627B57]",
    divider: "border-[#D2DCCB]",
    tag: "border-[#D4DDCD] bg-[#FAFCF8] text-[#5E7055]",
  },
  {
    name: "gold",
    background: "bg-[#F6E7C5]",
    border: "border-[#E9D5A8]",
    accent: "bg-[#D9B36D]",
    accentText: "text-[#80612C]",
    text: "text-[#66502E]",
    muted: "text-[#917B56]",
    soft: "bg-[#FBF2DF]",
    panel: "bg-[#FFFCF4]",
    panelBorder: "border-[#EEDDBA]",
    icon: "bg-[#F8EDDA] text-[#9A742F]",
    divider: "border-[#EBD9B5]",
    tag: "border-[#EBD9B5] bg-[#FFFCF4] text-[#80612C]",
  },
  {
    name: "blue-grey",
    background: "bg-[#E5E9E9]",
    border: "border-[#C9D4D5]",
    accent: "bg-[#93A9AD]",
    accentText: "text-[#52676B]",
    text: "text-[#43585C]",
    muted: "text-[#74878A]",
    soft: "bg-[#EEF2F2]",
    panel: "bg-[#FAFCFC]",
    panelBorder: "border-[#D5DEDF]",
    icon: "bg-[#E9EFEF] text-[#607A7E]",
    divider: "border-[#D1DCDD]",
    tag: "border-[#D1DCDD] bg-[#FAFCFC] text-[#52676B]",
  },
] as const;

type ServiceCardTheme = (typeof SERVICE_CARD_THEMES)[number];

/* -------------------------------------------------------------------------- */
/* Reusable styling                                                           */
/* -------------------------------------------------------------------------- */

const inputClass =
  "w-full rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] px-4 py-3 text-sm text-[#302719] placeholder:text-[#A69A85] outline-none transition focus:border-[#B88A4A] focus:ring-2 focus:ring-[#B88A4A]/15";

const selectClass =
  "w-full rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] px-4 py-3 text-sm text-[#302719] outline-none transition focus:border-[#B88A4A] focus:ring-2 focus:ring-[#B88A4A]/15";

const labelClass = "mb-1.5 block text-sm font-semibold text-[#554832]";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#9A6426] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#80521F] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6DDCA] bg-white px-4 py-2.5 text-sm font-medium text-[#62543E] transition hover:bg-[#FDF8EF]";

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function ServicesPage() {
  const router = useRouter();

  const { incrementServiceCount, decrementServiceCount } = useServiceContext();

  const objectUrlsRef = useRef<string[]>([]);

  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [salon, setSalon] = useState<SalonData | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [sortBy, setSortBy] = useState<SortBy>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null
  );

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [imagePreview, setImagePreview] = useState<string[]>([]);

  const [showUpgradePrompt, setShowUpgradePrompt] = useState<string | null>(
    null
  );

  const [removedImageUrls, setRemovedImageUrls] = useState<string[]>([]);

  const [formData, setFormData] = useState<ServiceFormData>(EMPTY_FORM);

  /* ------------------------------------------------------------------------ */
  /* Derived data                                                             */
  /* ------------------------------------------------------------------------ */

  const filteredServices = useMemo(() => {
    let result = [...services];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();

      result = result.filter(
        (service) =>
          service.name?.toLowerCase().includes(term) ||
          service.description?.toLowerCase().includes(term) ||
          service.category?.toLowerCase().includes(term) ||
          service.tags?.some((tag) => tag.toLowerCase().includes(term))
      );
    }

    if (filterStatus === "active") {
      result = result.filter((service) => service.isActive);
    } else if (filterStatus === "inactive") {
      result = result.filter((service) => !service.isActive);
    }

    result.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;

        case "amount":
          comparison = a.amount - b.amount;
          break;

        case "durationMinutes":
          comparison = a.durationMinutes - b.durationMinutes;
          break;

        case "createdAt":
          comparison =
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime();
          break;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

    return result;
  }, [services, searchTerm, filterStatus, sortBy, sortOrder]);

  const activeCount = services.filter((service) => service.isActive).length;

  const inactiveCount = services.length - activeCount;

  const averagePrice =
    services.length > 0
      ? services.reduce((sum, service) => sum + service.amount, 0) /
        services.length
      : 0;

  /* ------------------------------------------------------------------------ */
  /* Image URL helpers                                                        */
  /* ------------------------------------------------------------------------ */

  const rewriteImageUrl = (
    url: string,
    salonId?: string | number | null
  ): string => {
    if (!url) return url;

    if (url.startsWith("/api/uploads/")) return url;

    // Preserve the exact URL of a signed S3 object.
    if (/^https?:/i.test(url) && /[?&](?:X-Amz-Signature|Signature)=/i.test(url)) return url;

    const salonMatch = url.match(
      /\/api\/v1\/auth\/business\/salons\/images\/(.+)$/
    );

    if (salonMatch) {
      return `/api/uploads/salon/${salonMatch[1]}`;
    }

    const serviceMatch = url.match(
      /\/api\/v1\/auth\/(?:images\/services|services\/images)\/(.+)$/
    );

    if (serviceMatch) {
      return `/api/uploads/salon/${serviceMatch[1]}`;
    }

    const uploadsMatch = url.match(/\/uploads\/(?:services\/)?(.+)$/);

    if (uploadsMatch) {
      return `/api/uploads/salon/${uploadsMatch[1]}`;
    }

    if (url.startsWith("/") && !url.startsWith("//")) {
      return `/api/uploads/salon${url}`;
    }

    if (
      /^[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp|gif|avif|svg)$/i.test(url) &&
      salonId
    ) {
      return `/api/uploads/salon/${salonId}/${url}`;
    }

    return url;
  };

  const loadServiceImages = (
    service: Service,
    salonId?: string | number | null
  ): Service => {
    if (!service.serviceImages?.length) return service;

    return {
      ...service,
      serviceImages: service.serviceImages.map((url) =>
        rewriteImageUrl(url, salonId)
      ),
    };
  };

  const reverseProxyUrl = (url: string): string => {
    if (!url) return url;

    const match = url.match(
      /^\/api\/uploads\/salon\/(?:services\/)?(?:[^/]+\/)?([^/]+)$/
    );

    if (match) return match[1];

    const parts = url.split("/");

    return parts[parts.length - 1] || url;
  };

  const revokeObjectUrls = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));

    objectUrlsRef.current = [];
  };

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  /* ------------------------------------------------------------------------ */
  /* Session expiry handling                                                  */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    const handler = () => {
      setShowModal(false);
      setShowDeleteConfirm(null);
      setShowUpgradePrompt(null);
      setSuccessMessage(null);
      setError(null);
      setRemovedImageUrls([]);

      revokeObjectUrls();

      setImagePreview([]);
    };

    window.addEventListener("session-expiring", handler);

    return () => {
      window.removeEventListener("session-expiring", handler);
    };
  }, []);

  /* ------------------------------------------------------------------------ */
  /* Initial loading                                                          */
  /* ------------------------------------------------------------------------ */



  /* ------------------------------------------------------------------------ */
  /* Fetch categories                                                         */
  /* ------------------------------------------------------------------------ */

  const fetchCategories = useCallback(async () => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) return;

      const response = await fetch("/api/auth/categories?active=true", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();

        setCategories(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  }, []);

  /* ------------------------------------------------------------------------ */
  /* Fetch salon and services                                                 */
  /* ------------------------------------------------------------------------ */

  const fetchSalonAndServices = useCallback(async () => {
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

      if (detailsResponse.ok) {
        const details = await detailsResponse.json();

        setSalon(details.data || details);
      }

      const servicesResponse = await fetch(
        `/api/auth/services?salonId=${salonId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (servicesResponse.ok) {
        const servicesData = await servicesResponse.json();

        const list = Array.isArray(servicesData)
          ? servicesData
          : servicesData.data || [];

        const withImages = list.map((service: Service) =>
          loadServiceImages(service, salonId)
        );

        setServices(withImages);
      } else {
        setServices([]);
      }
    } catch (err) {
      console.error("Error fetching data:", err);

      setError(
        err instanceof Error ? err.message : "Failed to load services"
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const pending = window.setTimeout(() => {
      void fetchSalonAndServices();
      void fetchCategories();
    }, 0);
    return () => window.clearTimeout(pending);
  }, [fetchSalonAndServices, fetchCategories]);

  /* ------------------------------------------------------------------------ */
  /* Modal management                                                         */
  /* ------------------------------------------------------------------------ */

  const handleOpenModal = (service?: Service) => {
    setRemovedImageUrls([]);
    setError(null);

    if (!service) {
      const max = salon?.maxServices;

      if (max != null && max > 0 && services.length >= max) {
        setShowUpgradePrompt(
          `Your current subscription plan limits you to ${max} services. Please upgrade to add more.`
        );

        return;
      }
    }

    revokeObjectUrls();

    if (service) {
      setEditingService(service);

      setFormData({
        name: service.name,
        description: service.description || "",
        amount: service.amount,
        durationMinutes: service.durationMinutes,
        category: service.category || "",
        isActive: service.isActive,
        termsAndConditions: service.termsAndConditions || "",
        tags: service.tags ? service.tags.join(", ") : "",
        availability: service.availability || "Available",
        isFeatured: service.isFeatured || false,
        requiresBooking:
          service.requiresBooking !== undefined
            ? service.requiresBooking
            : true,
        images: [],
      });

      setImagePreview(service.serviceImages || []);
    } else {
      setEditingService(null);

      setFormData({ ...EMPTY_FORM, images: [] });

      setImagePreview([]);
    }

    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingService(null);
    setError(null);
    setImagePreview([]);
    setRemovedImageUrls([]);

    setFormData({ ...EMPTY_FORM, images: [] });

    revokeObjectUrls();
  };

  /* ------------------------------------------------------------------------ */
  /* Image management                                                         */
  /* ------------------------------------------------------------------------ */

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;

    if (!files?.length) return;

    const selectedFiles = Array.from(files);

    const remainingSlots = Math.max(0, 5 - imagePreview.length);

    if (remainingSlots === 0) {
      setError("You can upload a maximum of 5 images.");

      event.target.value = "";

      return;
    }

    const acceptedFiles = selectedFiles.slice(0, remainingSlots);

    const previews = acceptedFiles.map((file) => {
      const url = URL.createObjectURL(file);

      objectUrlsRef.current.push(url);

      return url;
    });

    setFormData((previous) => ({
      ...previous,
      images: [...previous.images, ...acceptedFiles],
    }));

    setImagePreview((previous) => [...previous, ...previews]);

    if (selectedFiles.length > remainingSlots) {
      setError("Only 5 images can be attached to a service.");
    } else {
      setError(null);
    }

    event.target.value = "";
  };

  const removeImage = (index: number) => {
    const target = imagePreview[index];

    if (target && !target.startsWith("blob:")) {
      const originalName = reverseProxyUrl(target);

      setRemovedImageUrls((previous) => [...previous, originalName]);
    } else if (target?.startsWith("blob:")) {
      const blobIndex = imagePreview
        .slice(0, index)
        .filter((url) => url.startsWith("blob:")).length;

      setFormData((previous) => ({
        ...previous,
        images: previous.images.filter((_, i) => i !== blobIndex),
      }));

      URL.revokeObjectURL(target);

      objectUrlsRef.current = objectUrlsRef.current.filter(
        (url) => url !== target
      );
    }

    setImagePreview((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  /* ------------------------------------------------------------------------ */
  /* Submit service                                                           */
  /* ------------------------------------------------------------------------ */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const salonId = salon?.id;

      if (!salonId) {
        throw new Error("Salon not found");
      }

      const hasNewImages = formData.images.length > 0;
      const hasRemovals = removedImageUrls.length > 0;

      const needsMultipart = hasNewImages || hasRemovals;

      const serviceData: Record<string, unknown> = {
        name: formData.name,
        description: formData.description || "",
        category: formData.category,

        amount:
          typeof formData.amount === "string"
            ? parseFloat(formData.amount)
            : formData.amount,

        durationMinutes: formData.durationMinutes,
        isActive: formData.isActive,
        termsAndConditions: formData.termsAndConditions || "",

        tags: formData.tags
          ? formData.tags.split(",").map((tag) => tag.trim())
          : [],

        availability: formData.availability || "Available",
        isFeatured: formData.isFeatured,
        requiresBooking: formData.requiresBooking,
        quantity: 1,
      };

      if (hasRemovals) {
        serviceData.removeImages = removedImageUrls;
      }

      let url: string;

      const method = editingService ? "PUT" : "POST";

      if (editingService) {
        url = needsMultipart
          ? `/api/auth/services/${editingService.id}/with-images`
          : `/api/auth/services/${editingService.id}`;
      } else {
        url = hasNewImages
          ? `/api/auth/services/with-images?salonId=${salonId}`
          : `/api/auth/services?salonId=${salonId}`;
      }

      let body: BodyInit;

      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
      };

      if (needsMultipart) {
        const formDataPayload = new FormData();

        formDataPayload.append(
          "service",
          new Blob([JSON.stringify(serviceData)], {
            type: "application/json",
          }),
          "service.json"
        );

        formData.images.forEach((image) => {
          formDataPayload.append("images", image);
        });

        body = formDataPayload;
      } else {
        headers["Content-Type"] = "application/json";

        body = JSON.stringify(serviceData);
      }

      const response = await fetch(url, {
        method,
        headers,
        body,
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || "Failed to save service"
        );
      }

      const saved = loadServiceImages(
        responseData.data || responseData,
        salonId
      );

      if (editingService) {
        setServices((previous) =>
          previous.map((service) =>
            service.id === saved.id ? saved : service
          )
        );

        setSuccessMessage("Service updated successfully.");
      } else {
        setServices((previous) => [saved, ...previous]);

        incrementServiceCount();

        setSuccessMessage("Service created successfully.");
      }

      handleCloseModal();

      window.setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error("Submit error:", err);

      const message =
        err instanceof Error ? err.message : "Failed to save service";

      if (
        message.toLowerCase().includes("subscription plan limit") ||
        message.toLowerCase().includes("upgrade to add")
      ) {
        setShowUpgradePrompt(message);
        setShowModal(false);
      } else {
        setError(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Delete service                                                           */
  /* ------------------------------------------------------------------------ */

  const handleDelete = async (serviceId: string) => {
    try {
      if (!serviceId) return;

      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await fetch(`/api/auth/services/${serviceId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || "Failed to delete service"
        );
      }

      setServices((previous) =>
        previous.filter((service) => service.id !== serviceId)
      );

      decrementServiceCount();

      setShowDeleteConfirm(null);

      setSuccessMessage("Service deleted successfully.");

      window.setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error("Delete error:", err);

      setError(
        err instanceof Error ? err.message : "Failed to delete service"
      );
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Toggle service status                                                    */
  /* ------------------------------------------------------------------------ */

  const handleToggleStatus = async (serviceId: string) => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setError("Not authenticated");
        return;
      }

      const response = await fetch(
        `/api/auth/services/${serviceId}/toggle`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error("Server returned an error");
      }

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || "Failed to toggle");
      }

      const updated = loadServiceImages(
        responseData.data || responseData,
        salon?.id
      );

      setServices((previous) =>
        previous.map((service) =>
          service.id === updated.id ? updated : service
        )
      );

      setSuccessMessage(
        `Service ${updated.isActive ? "activated" : "deactivated"} successfully.`
      );

      window.setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error("Toggle error:", err);

      setError(
        err instanceof Error ? err.message : "Failed to toggle service"
      );
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Formatters                                                               */
  /* ------------------------------------------------------------------------ */

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
    }).format(amount);

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;

    const hours = Math.floor(minutes / 60);

    const remainingMinutes = minutes % 60;

    return remainingMinutes > 0
      ? `${hours}h ${remainingMinutes}min`
      : `${hours}h`;
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const resetFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
    setSortBy("name");
    setSortOrder("asc");
  };

  /* ------------------------------------------------------------------------ */
  /* Loading                                                                  */
  /* ------------------------------------------------------------------------ */

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-[3px] border-[#E9DFC9] border-t-[#9A6426]" />

          <p className="mt-4 text-sm font-medium text-[#81745F]">
            Loading your services...
          </p>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Main page                                                                */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="space-y-6 pb-8">
      {/* Page heading */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B88A4A]" />

            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A6426]">
              Salon management
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#302719] md:text-3xl">
            Services
          </h1>

          <p className="mt-1.5 max-w-xl text-sm text-[#81745F]">
            {salon?.name
              ? `Manage the services offered by ${salon.name}.`
              : "Manage your salon services, pricing and availability."}
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className={primaryButton}
        >
          <PlusIcon className="h-4 w-4" />
          Add service
        </button>
      </div>

      {/* Success message */}

      {successMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-[#DCE8D8] bg-[#F0F5ED] px-4 py-3">
          <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#54765B]" />

          <p className="text-sm font-medium text-[#49664F]">
            {successMessage}
          </p>

          <button
            onClick={() => setSuccessMessage(null)}
            className="ml-auto rounded-lg p-1 text-[#54765B] transition hover:bg-[#E2ECDD]"
            aria-label="Dismiss success message"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Error message */}

      {error && !showModal && (
        <div className="flex items-center gap-3 rounded-xl border border-[#F0DCD5] bg-[#FAF0EC] px-4 py-3">
          <ExclamationTriangleIcon className="h-5 w-5 shrink-0 text-[#A24D42]" />

          <p className="text-sm text-[#93483E]">{error}</p>

          <button
            onClick={() => setError(null)}
            className="ml-auto rounded-lg p-1 text-[#A24D42] transition hover:bg-[#F5E2DC]"
            aria-label="Dismiss error"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Overview statistics */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total services"
          value={services.length.toString()}
          icon={TagIcon}
          description="Services in your catalogue"
          tone="gold"
        />

        <StatCard
          label="Active services"
          value={activeCount.toString()}
          icon={CheckCircleIcon}
          description="Currently available"
          tone="sage"
        />

        <StatCard
          label="Inactive services"
          value={inactiveCount.toString()}
          icon={EyeSlashIcon}
          description="Currently hidden"
          tone="neutral"
        />

        <StatCard
          label="Average price"
          value={formatCurrency(averagePrice)}
          icon={CurrencyPoundIcon}
          description="Across all services"
          tone="peach"
        />
      </div>

      {/* Search and filter controls */}

      <section className="rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] p-4 shadow-[0_2px_12px_rgba(72,54,25,0.035)]">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49781]" />

            <input
              type="search"
              placeholder="Search by service, description, category or tag..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full rounded-xl border border-[#E6DDCA] bg-[#FDFBF7] py-3 pl-10 pr-4 text-sm text-[#302719] outline-none transition placeholder:text-[#A69A85] focus:border-[#B88A4A] focus:ring-2 focus:ring-[#B88A4A]/10"
            />
          </div>

          <button
            onClick={() => setShowFilters((previous) => !previous)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
              showFilters
                ? "border-[#D7BD92] bg-[#F8F0E2] text-[#80521F]"
                : "border-[#E6DDCA] bg-white text-[#62543E] hover:bg-[#FDF8EF]"
            }`}
          >
            <AdjustmentsHorizontalIcon className="h-4 w-4" />

            Filters

            {showFilters ? (
              <ChevronUpIcon className="h-4 w-4" />
            ) : (
              <ChevronDownIcon className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Filter panel */}

        {showFilters && (
          <div className="mt-4 border-t border-[#EEE7D9] pt-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
              <div>
                <label className={labelClass}>Service status</label>

                <select
                  value={filterStatus}
                  onChange={(event) =>
                    setFilterStatus(event.target.value as FilterStatus)
                  }
                  className={selectClass}
                >
                  <option value="all">All services</option>
                  <option value="active">Active only</option>
                  <option value="inactive">Inactive only</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Sort services by</label>

                <div className="flex gap-2">
                  <select
                    value={sortBy}
                    onChange={(event) =>
                      setSortBy(event.target.value as SortBy)
                    }
                    className={selectClass}
                  >
                    <option value="name">Name</option>
                    <option value="amount">Price</option>
                    <option value="durationMinutes">Duration</option>
                    <option value="createdAt">Date added</option>
                  </select>

                  <button
                    onClick={() =>
                      setSortOrder((previous) =>
                        previous === "asc" ? "desc" : "asc"
                      )
                    }
                    className="flex h-[46px] w-12 shrink-0 items-center justify-center rounded-xl border border-[#E6DDCA] bg-white text-[#74664F] transition hover:bg-[#FDF8EF]"
                    aria-label="Toggle sort order"
                    title={
                      sortOrder === "asc"
                        ? "Ascending order"
                        : "Descending order"
                    }
                  >
                    {sortOrder === "asc" ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-end justify-between gap-3">
                <p className="pb-3 text-xs text-[#81745F]">
                  {filteredServices.length} result
                  {filteredServices.length !== 1 ? "s" : ""}
                </p>

                <button
                  onClick={resetFilters}
                  className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A6426] transition hover:text-[#80521F]"
                >
                  <ArrowPathIcon className="h-3.5 w-3.5" />
                  Reset filters
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Results heading */}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#302719]">
            Your service catalogue
          </h2>

          <p className="mt-0.5 text-xs text-[#8B7D67]">
            {filteredServices.length} service
            {filteredServices.length !== 1 ? "s" : ""} displayed
          </p>
        </div>

        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="text-xs font-semibold text-[#9A6426] hover:text-[#80521F]"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Services grid */}

      {filteredServices.length === 0 ? (
        <EmptyState
          hasSearch={Boolean(searchTerm || filterStatus !== "all")}
          onAdd={() => handleOpenModal()}
          onReset={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              theme={
                SERVICE_CARD_THEMES[index % SERVICE_CARD_THEMES.length]
              }
              showDeleteConfirm={showDeleteConfirm}
              onEdit={() => handleOpenModal(service)}
              onToggle={() => handleToggleStatus(service.id)}
              onDeleteRequest={() => setShowDeleteConfirm(service.id)}
              onDeleteCancel={() => setShowDeleteConfirm(null)}
              onDeleteConfirm={() => handleDelete(service.id)}
              formatCurrency={formatCurrency}
              formatDuration={formatDuration}
              formatDate={formatDate}
            />
          ))}
        </div>
      )}

      {/* Upgrade prompt */}

      {showUpgradePrompt && (
        <UpgradeModal
          message={showUpgradePrompt}
          onClose={() => setShowUpgradePrompt(null)}
          onUpgrade={() => {
            setShowUpgradePrompt(null);
            router.push("/dashboard/subscription");
          }}
        />
      )}

      {/* Add / edit service modal */}

      {showModal && (
        <ServiceModal
          editingService={editingService}
          formData={formData}
          setFormData={setFormData}
          categories={categories}
          imagePreview={imagePreview}
          error={error}
          isSubmitting={isSubmitting}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          onImageChange={handleImageChange}
          onRemoveImage={removeImage}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Stat card                                                                  */
/* -------------------------------------------------------------------------- */

function StatCard({
  label,
  value,
  icon: Icon,
  description,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  description: string;
  tone: "gold" | "sage" | "neutral" | "peach";
}) {
  const tones = {
    gold: {
      background: "bg-[#F6E7C5]",
      border: "border-[#E9D5A8]",
      iconBackground: "bg-[#D9B36D]",
      text: "text-[#66502E]",
      muted: "text-[#917B56]",
    },
    sage: {
      background: "bg-[#E8EBDD]",
      border: "border-[#CFD9C5]",
      iconBackground: "bg-[#A8B99D]",
      text: "text-[#45533D]",
      muted: "text-[#78846E]",
    },
    neutral: {
      background: "bg-[#E5E9E9]",
      border: "border-[#C9D4D5]",
      iconBackground: "bg-[#93A9AD]",
      text: "text-[#43585C]",
      muted: "text-[#74878A]",
    },
    peach: {
      background: "bg-[#F8E4D3]",
      border: "border-[#EFC9AE]",
      iconBackground: "bg-[#EFA77F]",
      text: "text-[#684936]",
      muted: "text-[#92715C]",
    },
  };

  const style = tones[tone];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border ${style.border} ${style.background} p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(48,39,25,0.08)]`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-[10px] font-bold uppercase tracking-[0.1em] ${style.muted}`}
          >
            {label}
          </p>

          <p
            className={`mt-3 break-words text-2xl font-bold tracking-tight ${style.text}`}
          >
            {value}
          </p>

          <p className={`mt-1 text-[10px] ${style.muted}`}>
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconBackground} text-white shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Empty state                                                                */
/* -------------------------------------------------------------------------- */

function EmptyState({
  hasSearch,
  onAdd,
  onReset,
}: {
  hasSearch: boolean;
  onAdd: () => void;
  onReset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#DCCFB8] bg-[#FFFEFB] px-6 py-14 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EADCC3] bg-[#F8F0E2]">
        <TagIcon className="h-8 w-8 text-[#9A6426]" />
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#302719]">
        {hasSearch ? "No matching services" : "Your catalogue is waiting"}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#81745F]">
        {hasSearch
          ? "We couldn't find any services matching your current search or filters. Try adjusting your criteria."
          : "Start building your salon catalogue by adding the services your clients can book."}
      </p>

      {hasSearch ? (
        <button onClick={onReset} className={`${secondaryButton} mt-6`}>
          <ArrowPathIcon className="h-4 w-4" />
          Clear filters
        </button>
      ) : (
        <button onClick={onAdd} className={`${primaryButton} mt-6`}>
          <PlusIcon className="h-4 w-4" />
          Add your first service
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Service card                                                               */
/* -------------------------------------------------------------------------- */

function ServiceGallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const count = images.length;
  const index = Math.min(selected, count - 1);
  const current = images[index];
  const move = (step: number) => setSelected((i) =>
    (Math.min(i, count - 1) + step + count) % count
  );

  const frame = (large: boolean) => (
    <div
      className={large ? "relative h-[72dvh] w-full touch-pan-y bg-[#201B16]" : "relative h-40 w-full touch-pan-y"}
      onTouchStart={event => {
        const start = event.touches[0];
        touch.current = event.touches.length === 1 ? {x: start.clientX, y: start.clientY} : null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={event => {
        const start = touch.current;
        touch.current = null;
        if (!start || event.changedTouches.length !== 1 || count < 2) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - start.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.clientY - start.y) * 1.4) {
          if (event.cancelable) event.preventDefault();
          move(dx < 0 ? 1 : -1);
        }
      }}
    >
      {failed.includes(current) ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#F7F2EA] text-xs text-[#594B3A]">
          <span>Photo {index + 1} unavailable</span>
          <button type="button" className="font-semibold underline"
            onClick={() => setFailed(list => list.filter(url => url !== current))}>
            Retry
          </button>
        </div>
      ) : (
        <img key={current} src={current} draggable={false}
          alt={name + " photo " + (index + 1)}
          className={large ? "h-full w-full object-contain" : "h-full w-full object-cover"}
          onError={() => setFailed(list => list.includes(current) ? list : [...list, current])}
        />
      )}
      {!large && !failed.includes(current) && (
        <button type="button" className="absolute inset-0 cursor-zoom-in focus-visible:ring-2 focus-visible:ring-inset"
          aria-label={"Enlarge photo of " + name} onClick={() => dialog.current?.showModal()} />
      )}
      <span aria-live="polite" className="pointer-events-none absolute left-3 top-3 rounded-lg bg-[#302719]/80 px-2.5 py-1 text-xs font-semibold text-white">
        {index + 1} / {count}
      </span>
      {count > 1 && ([-1, 1] as const).map(step => (
        <button key={step} type="button" aria-label={step < 0 ? "Previous photo" : "Next photo"}
          onClick={() => move(step)}
          className={`absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#493D35] shadow-md hover:bg-white ${step < 0 ? "left-2" : "right-2"}`}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d={step < 0 ? "M13 4 L7 10 L13 16" : "M7 4 L13 10 L7 16"} />
          </svg>
        </button>
      ))}
    </div>
  );

  return (
    <div role="group" aria-label={name + " photos"}
      onKeyDown={event => {
        if (count < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}>
      {frame(false)}
      {count > 1 && (
        <div className="flex gap-1.5 overflow-x-auto bg-white/75 p-2">
          {images.map((src, i) => (
            <button key={i} type="button" aria-label={"View photo " + (i + 1)}
              aria-pressed={index === i} onClick={() => setSelected(i)}
              className={`h-11 min-w-0 flex-1 overflow-hidden rounded-lg border-2 text-xs ${index === i ? "border-[#9A6426]" : "border-transparent opacity-80 hover:opacity-100"}`}>
              {failed.includes(src) ? i + 1 : (
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover"
                  onError={() => setFailed(list => list.includes(src) ? list : [...list, src])} />
              )}
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label={name + " full-size photos"}
        className="fixed inset-0 m-auto w-[94vw] max-w-4xl overflow-hidden rounded-2xl bg-[#201B16] p-0 text-white backdrop:bg-black/75">
        <div className="flex items-center justify-between gap-3 px-4 py-2">
          <span className="truncate text-sm font-semibold">{name}</span>
          <button type="button" aria-label="Close gallery" className="rounded-lg p-2 hover:bg-white/15"
            onClick={() => dialog.current?.close()}><XMarkIcon className="h-5 w-5" /></button>
        </div>
        {frame(true)}
      </dialog>
    </div>
  );
}

function ServiceCard({
  service,
  theme,
  showDeleteConfirm,
  onEdit,
  onToggle,
  onDeleteRequest,
  onDeleteCancel,
  onDeleteConfirm,
  formatCurrency,
  formatDuration,
  formatDate,
}: {
  service: Service;
  theme: ServiceCardTheme;
  showDeleteConfirm: string | null;
  onEdit: () => void;
  onToggle: () => void;
  onDeleteRequest: () => void;
  onDeleteCancel: () => void;
  onDeleteConfirm: () => void;
  formatCurrency: (amount: number) => string;
  formatDuration: (minutes: number) => string;
  formatDate: (date: string) => string;
}) {
  const images = (service.serviceImages || []).filter(url => typeof url === "string" && url.trim().length > 0);

  const hasImages = images.length > 0;

  return (
    <article
      className={`
        group overflow-hidden rounded-2xl border-2
        ${theme.background}
        ${theme.border}
        shadow-sm
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-lg
      `}
    >
      {/* Header */}

      <div
        className={`flex items-start justify-between gap-3 border-b ${theme.divider} px-5 py-4`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`truncate text-sm font-bold ${theme.text}`}>
              {service.name}
            </h3>

            {service.isFeatured && (
              <span
                className={`inline-flex items-center gap-1 rounded-md ${theme.soft} px-2 py-1 text-[9px] font-bold ${theme.accentText}`}
              >
                <StarIcon className="h-3 w-3" />
                Featured
              </span>
            )}
          </div>

          <p className={`mt-1 text-xs ${theme.muted}`}>
            {service.category || "Uncategorised service"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={onToggle}
            className={`rounded-lg p-2 ${theme.muted} transition hover:bg-white/70`}
            title={service.isActive ? "Deactivate service" : "Activate service"}
            aria-label={
              service.isActive ? "Deactivate service" : "Activate service"
            }
          >
            {service.isActive ? (
              <EyeIcon className="h-4 w-4" />
            ) : (
              <EyeSlashIcon className="h-4 w-4" />
            )}
          </button>

          <button
            onClick={onEdit}
            className={`rounded-lg p-2 ${theme.muted} transition hover:bg-white/70 hover:text-[#9A6426]`}
            title="Edit service"
            aria-label="Edit service"
          >
            <PencilIcon className="h-4 w-4" />
          </button>

          <button
            onClick={onDeleteRequest}
            className="rounded-lg p-2 text-[#A28A7F] transition hover:bg-[#FAEEE8] hover:text-[#A24D42]"
            title="Delete service"
            aria-label="Delete service"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Image */}

      <div
        className={`relative mx-5 mt-4 overflow-hidden rounded-xl border ${theme.panelBorder} ${theme.panel}`}
      >
        {hasImages ? (
          <ServiceGallery key={JSON.stringify(images)} name={service.name} images={images} />
        ) : (
          <div className="flex h-40 w-full flex-col items-center justify-center gap-2">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl border ${theme.panelBorder} bg-white/80`}
            >
              <PhotoIcon className={`h-5 w-5 ${theme.muted}`} />
            </div>

            <span
              className={`text-[10px] font-semibold uppercase tracking-wider ${theme.muted}`}
            >
              No service image
            </span>
          </div>
        )}
      </div>

      {/* Main content */}

      <div className="p-5">
        <p className={`min-h-[40px] text-xs leading-5 ${theme.muted}`}>
          {service.description ||
            "No description has been added for this service."}
        </p>

        {/* Price and duration */}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div
            className={`rounded-xl border ${theme.panelBorder} ${theme.panel} p-3`}
          >
            <div className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${theme.icon}`}
              >
                <CurrencyPoundIcon className="h-3.5 w-3.5" />
              </div>

              <span
                className={`text-[10px] font-semibold uppercase tracking-wide ${theme.muted}`}
              >
                Price
              </span>
            </div>

            <p className={`mt-2 text-lg font-bold tracking-tight ${theme.text}`}>
              {formatCurrency(service.amount)}
            </p>
          </div>

          <div
            className={`rounded-xl border ${theme.panelBorder} ${theme.panel} p-3`}
          >
            <div className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${theme.icon}`}
              >
                <ClockIcon className="h-3.5 w-3.5" />
              </div>

              <span
                className={`text-[10px] font-semibold uppercase tracking-wide ${theme.muted}`}
              >
                Duration
              </span>
            </div>

            <p className={`mt-2 text-lg font-bold tracking-tight ${theme.text}`}>
              {formatDuration(service.durationMinutes)}
            </p>
          </div>
        </div>

        {/* Service attributes */}

        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ${
              service.requiresBooking
                ? "bg-[#EEF4EC] text-[#54765B]"
                : "bg-white/70 text-[#81745F]"
            }`}
          >
            <CalendarDaysIcon className="h-3 w-3" />

            {service.requiresBooking ? "Booking required" : "Walk-ins allowed"}
          </span>

          {service.availability && (
            <span
              className={`rounded-lg ${theme.soft} px-2.5 py-1.5 text-[10px] font-semibold ${theme.accentText}`}
            >
              {service.availability}
            </span>
          )}
        </div>

        {/* Tags */}

        {service.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {service.tags.slice(0, 3).map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className={`rounded-md border px-2 py-1 text-[10px] ${theme.tag}`}
              >
                {tag}
              </span>
            ))}

            {service.tags.length > 3 && (
              <span
                className={`rounded-md border px-2 py-1 text-[10px] ${theme.tag}`}
              >
                +{service.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}

        <div
          className={`mt-5 flex items-center justify-between border-t ${theme.divider} pt-4`}
        >
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold ${
              service.isActive
                ? "border-[#DCE8D8] bg-[#EEF4EC] text-[#54765B]"
                : "border-[#E8E0D2] bg-[#F3F0E9] text-[#81745F]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                service.isActive ? "bg-[#6E966F]" : "bg-[#A99D88]"
              }`}
            />

            {service.isActive ? "Active" : "Inactive"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 text-[10px] ${theme.muted}`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />

            Added {formatDate(service.createdAt)}
          </span>
        </div>

        {/* Delete confirmation */}

        {showDeleteConfirm === service.id && (
          <div className="mt-4 rounded-xl border border-[#F0DCD5] bg-[#FAF0EC] p-3">
            <div className="flex items-start gap-2">
              <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#A24D42]" />

              <div>
                <p className="text-xs font-bold text-[#93483E]">
                  Delete this service?
                </p>

                <p className="mt-1 text-xs text-[#A16B61]">
                  &quot;{service.name}&quot; will be removed from your
                  catalogue.
                </p>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={onDeleteCancel}
                className="flex-1 rounded-lg border border-[#E6DDCA] bg-white py-2 text-xs font-semibold text-[#62543E] transition hover:bg-[#FDF8EF]"
              >
                Cancel
              </button>

              <button
                onClick={onDeleteConfirm}
                className="flex-1 rounded-lg bg-[#A24D42] py-2 text-xs font-semibold text-white transition hover:bg-[#8D3E35]"
              >
                Delete service
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Upgrade modal                                                              */
/* -------------------------------------------------------------------------- */

function UpgradeModal({
  message,
  onClose,
  onUpgrade,
}: {
  message: string;
  onClose: () => void;
  onUpgrade: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#302719]/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] shadow-[0_24px_70px_rgba(48,39,25,0.2)]">
        <div className="h-1 bg-[#B88A4A]" />

        <div className="p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EADCC3] bg-[#F8F0E2]">
            <BoltIcon className="h-7 w-7 text-[#9A6426]" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#302719]">
            Service limit reached
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#81745F]">
            {message}
          </p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button onClick={onUpgrade} className={`${primaryButton} flex-1`}>
              View subscription plans
            </button>

            <button onClick={onClose} className={`${secondaryButton} flex-1`}>
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Service modal                                                              */
/* -------------------------------------------------------------------------- */

function ServiceModal({
  editingService,
  formData,
  setFormData,
  categories,
  imagePreview,
  error,
  isSubmitting,
  onClose,
  onSubmit,
  onImageChange,
  onRemoveImage,
}: {
  editingService: Service | null;
  formData: ServiceFormData;
  setFormData: React.Dispatch<React.SetStateAction<ServiceFormData>>;
  categories: Category[];
  imagePreview: string[];
  error: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (index: number) => void;
}) {
  const updateField = <K extends keyof ServiceFormData>(
    field: K,
    value: ServiceFormData[K]
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#302719]/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#E6DDCA] bg-[#FFFEFB] shadow-[0_24px_70px_rgba(48,39,25,0.22)] sm:rounded-2xl">
        {/* Modal header */}

        <div className="flex shrink-0 items-center justify-between border-b border-[#EEE7D9] bg-[#FFFEFB] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9A6426]">
              Service catalogue
            </p>

            <h2 className="mt-1 text-lg font-bold text-[#302719]">
              {editingService ? "Edit service" : "Add a new service"}
            </h2>

            <p className="mt-0.5 text-xs text-[#81745F]">
              Set up the details clients will see when booking.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E6DDCA] bg-white p-2 text-[#74664F] transition hover:bg-[#F8F5EF]"
            aria-label="Close modal"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Modal body */}

        <form
          onSubmit={onSubmit}
          className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 sm:p-6"
        >
          {/* Basic details */}

          <section>
            <SectionHeading
              number="01"
              title="Basic information"
              description="Give your service a clear name and description."
            />

            <div className="mt-4 space-y-4">
              <div>
                <label className={labelClass}>Service name *</label>

                <input
                  type="text"
                  value={formData.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  className={inputClass}
                  required
                  maxLength={100}
                  placeholder="e.g. Knotless braids"
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>

                <textarea
                  value={formData.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  className={`${inputClass} min-h-[100px] resize-y`}
                  rows={3}
                  placeholder="Describe the service and what's included..."
                />
              </div>

              <div>
                <label className={labelClass}>Service category</label>

                <select
                  value={formData.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="">Select a category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Tags</label>

                <input
                  type="text"
                  value={formData.tags}
                  onChange={(event) =>
                    updateField("tags", event.target.value)
                  }
                  className={inputClass}
                  placeholder="Premium, Express, Bridal"
                />

                <p className="mt-1.5 text-[11px] text-[#A0937E]">
                  Separate each tag with a comma.
                </p>
              </div>
            </div>
          </section>

          <div className="border-t border-[#EEE7D9]" />

          {/* Pricing and duration */}

          <section>
            <SectionHeading
              number="02"
              title="Pricing and duration"
              description="Set the price and expected appointment length."
            />

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Price (£) *</label>

                <div className="relative">
                  <CurrencyPoundIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A6426]" />

                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(event) =>
                      updateField("amount", event.target.value)
                    }
                    className={`${inputClass} pl-10`}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Duration (minutes) *</label>

                <div className="relative">
                  <ClockIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A6426]" />

                  <input
                    type="number"
                    value={formData.durationMinutes}
                    onChange={(event) =>
                      updateField(
                        "durationMinutes",
                        parseInt(event.target.value, 10) || 0
                      )
                    }
                    className={`${inputClass} pl-10`}
                    required
                    min="5"
                    step="5"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="border-t border-[#EEE7D9]" />

          {/* Availability */}

          <section>
            <SectionHeading
              number="03"
              title="Availability and booking"
              description="Control how clients can access this service."
            />

            <div className="mt-4">
              <label className={labelClass}>Availability</label>

              <select
                value={formData.availability}
                onChange={(event) =>
                  updateField("availability", event.target.value)
                }
                className={selectClass}
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
                <option value="Booked">Booked</option>
              </select>
            </div>

            <div className="mt-4 space-y-2">
              <CheckboxRow
                label="Active service"
                description="Clients can see this service."
                checked={formData.isActive}
                onChange={(value) => updateField("isActive", value)}
              />

              <CheckboxRow
                label="Featured service"
                description="Highlight this service in your catalogue."
                checked={formData.isFeatured}
                onChange={(value) => updateField("isFeatured", value)}
              />

              <CheckboxRow
                label="Requires booking"
                description="Clients must book an appointment for this service."
                checked={formData.requiresBooking}
                onChange={(value) => updateField("requiresBooking", value)}
              />
            </div>
          </section>

          <div className="border-t border-[#EEE7D9]" />

          {/* Terms */}

          <section>
            <SectionHeading
              number="04"
              title="Terms and conditions"
              description="Add any important information clients should know."
            />

            <div className="mt-4">
              <label className={labelClass}>Service terms</label>

              <textarea
                value={formData.termsAndConditions}
                onChange={(event) =>
                  updateField("termsAndConditions", event.target.value)
                }
                className={`${inputClass} min-h-[90px] resize-y`}
                rows={3}
                placeholder="e.g. Please arrive 10 minutes before your appointment..."
              />
            </div>
          </section>

          <div className="border-t border-[#EEE7D9]" />

          {/* Images */}

          <section>
            <SectionHeading
              number="05"
              title="Service images"
              description="Show clients examples of the service you provide."
            />

            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {imagePreview.map((preview, index) => (
                <div
                  key={`${preview}-${index}`}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-[#E6DDCA] bg-[#F5F0E7]"
                >
                  <img
                    src={preview}
                    alt={`Service preview ${index + 1}`}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => onRemoveImage(index)}
                    className="absolute right-1.5 top-1.5 rounded-lg bg-[#302719]/75 p-1.5 text-white opacity-100 transition hover:bg-[#A24D42] sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label={`Remove image ${index + 1}`}
                  >
                    <XMarkIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {imagePreview.length < 5 && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DCCFB8] bg-[#FDFBF7] text-[#9A6426] transition hover:border-[#B88A4A] hover:bg-[#F8F0E2]">
                  <PhotoIcon className="h-6 w-6" />

                  <span className="mt-1.5 text-[10px] font-semibold">
                    Add image
                  </span>

                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={onImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <p className="mt-2 text-[11px] text-[#A0937E]">
              Upload up to 5 images. Supported image formats are accepted by
              your browser.
            </p>
          </section>

          {/* Error */}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#F0DCD5] bg-[#FAF0EC] p-3">
              <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#A24D42]" />

              <p className="text-sm text-[#93483E]">{error}</p>
            </div>
          )}

          {/* Form actions */}

          <div className="flex flex-col-reverse gap-2 border-t border-[#EEE7D9] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className={`${secondaryButton} sm:min-w-[120px]`}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`${primaryButton} sm:min-w-[170px]`}
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircleIcon className="h-4 w-4" />
                  {editingService ? "Save changes" : "Create service"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Modal section heading                                                      */
/* -------------------------------------------------------------------------- */

function SectionHeading({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F8F0E2] text-[10px] font-bold text-[#9A6426]">
        {number}
      </span>

      <div>
        <h3 className="text-sm font-bold text-[#302719]">{title}</h3>

        <p className="mt-0.5 text-xs text-[#81745F]">{description}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Checkbox row                                                               */
/* -------------------------------------------------------------------------- */

function CheckboxRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#EDE5D5] bg-[#FDFBF7] p-3 transition hover:border-[#D8C5A3] hover:bg-[#FDF8EF]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[#D6C7AC] accent-[#9A6426] focus:ring-[#B88A4A]/20"
      />

      <span className="min-w-0">
        <span className="block text-xs font-semibold text-[#554832]">
          {label}
        </span>

        <span className="mt-0.5 block text-[11px] leading-4 text-[#93856F]">
          {description}
        </span>
      </span>
    </label>
  );
}