export interface Package {
  name: string;
  price: number;
}

export interface Product {
  id?: string;
  name: string;
  image: string;
  status: 'in' | 'out';
  avgRating?: string | number;
  delivery?: string;
  inputLabel?: string;
  description?: string;
  packages: Package[];
  categoryName?: string;
  regularPrice?: number;
  offerPrice?: number;
  duration?: string;
  subCategory?: string;
  priority?: number;
}

export interface Category {
  id?: string;
  name: string;
  priority?: number;
  products: Product[];
}

export interface Slide {
  img: string;
  link?: string;
}

export type BgDisplayMode = 'none' | 'image' | 'video' | 'image_and_video' | 'preset_nature_grid';
export type DeviceBgMode = 'inherit' | BgDisplayMode;
export type BgDeviceKey = 'desktop' | 'tablet' | 'mobile';

export interface DeviceBgMedia {
  mode?: DeviceBgMode;
  imageUrl?: string;
  videoUrl?: string;
  videoSource?: 'url' | 'storage' | 'firestore_chunks';
  videoVersion?: string;
  videoDocKey?: string;
  overlayOpacity?: number;
  blurAmount?: number;
}

export interface BackgroundThemeSettings {
  enabled: boolean;
  mode: BgDisplayMode;
  imageUrl?: string;
  videoUrl?: string;
  videoSource?: 'url' | 'storage' | 'firestore_chunks';
  videoVersion?: string;
  videoDocKey?: string;
  overlayOpacity?: number; // 0 - 85
  blurAmount?: number; // 0 - 16
  glassCards?: boolean;
  devices?: {
    desktop?: DeviceBgMedia;
    tablet?: DeviceBgMedia;
    mobile?: DeviceBgMedia;
  };
}

export interface AppSettings {
  storeName?: string;
  headerLogo: string;
  noticeText: string;
  favicon?: string;
  faviconUrl?: string;
  storeIconUrl?: string;
  sliderData: Slide[];
  payments: {
    bkash: string;
    bkashImg: string;
    nagad: string;
    nagadImg: string;
  };
  walletPayImg?: string;
  manualPayImg?: string;
  popupIcon?: string;
  popupUrl?: string;
  operatingHours?: string;
  deliverySpeedText?: string;
  whatsappPhone?: string;
  bgTheme?: BackgroundThemeSettings;
}

export interface Order {
  id: string;
  product: string;
  package: string;
  price: number;
  playerInfo: string;
  status: 'Pending' | 'Success' | 'Cancel';
  method: string;
  trx?: string;
  senderPhone?: string;
  userEmail?: string;
  timeString: string;
  timestamp?: number;
}

export interface Review {
  id: string;
  userName: string;
  userEmail?: string;
  memberId?: string;
  userPhoto?: string;
  productName: string;
  rating: number;
  comment: string;
  status?: string;
  timestamp?: string;
  dateFormatted?: string;
  helpfulCount?: number;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  isLoggedIn: boolean;
  memberId: string;
  joinDate?: string;
  photoUrl?: string;
}
