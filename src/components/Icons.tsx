import React from 'react';
import {
  Calendar,
  Clock,
  User,
  Eye,
  Tag,
  Folder,
  Search,
  Menu,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  Phone,
  Mail,
  MapPin,
  Facebook,
  Twitter,
  Link2,
  Youtube,
  Play,
  Image as ImageIcon,
  Users,
  Info,
  Target,
  Network,
  FileText,
  Send,
  Newspaper,
  Copy,
  Check,
  AlertCircle,
  MessageSquare,
  Lock,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  ShieldCheck,
  Settings,
  ExternalLink,
} from 'lucide-react';

interface IconProps {
  name: string;
  className?: string;
}

export const DesaIcon: React.FC<IconProps> = ({ name, className = 'desa-ico' }) => {
  const props = { className, 'aria-hidden': true as const, strokeWidth: 2 };
  switch (name) {
    case 'calendar':
      return <Calendar {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'user':
      return <User {...props} />;
    case 'eye':
      return <Eye {...props} />;
    case 'tag':
      return <Tag {...props} />;
    case 'folder':
      return <Folder {...props} />;
    case 'search':
      return <Search {...props} />;
    case 'menu':
      return <Menu {...props} />;
    case 'close':
      return <X {...props} />;
    case 'chevron-down':
      return <ChevronDown {...props} />;
    case 'chevron-left':
      return <ChevronLeft {...props} />;
    case 'chevron-right':
      return <ChevronRight {...props} />;
    case 'arrow-right':
      return <ArrowRight {...props} />;
    case 'arrow-left':
      return <ArrowLeft {...props} />;
    case 'arrow-up':
      return <ArrowUp {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'mail':
      return <Mail {...props} />;
    case 'map-pin':
      return <MapPin {...props} />;
    case 'facebook':
      return <Facebook {...props} />;
    case 'twitter':
      return <Twitter {...props} />;
    case 'link':
      return <Link2 {...props} />;
    case 'youtube':
      return <Youtube {...props} />;
    case 'play':
      return <Play {...props} />;
    case 'image':
      return <ImageIcon {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'info':
      return <Info {...props} />;
    case 'target':
      return <Target {...props} />;
    case 'sitemap':
      return <Network {...props} />;
    case 'send':
      return <Send {...props} />;
    case 'newspaper':
      return <Newspaper {...props} />;
    case 'copy':
      return <Copy {...props} />;
    case 'check':
      return <Check {...props} />;
    case 'alert-circle':
      return <AlertCircle {...props} />;
    case 'message-square':
      return <MessageSquare {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'log-out':
      return <LogOut {...props} />;
    case 'plus':
      return <Plus {...props} />;
    case 'edit':
      return <Pencil {...props} />;
    case 'trash':
      return <Trash2 {...props} />;
    case 'refresh':
      return <RefreshCw {...props} />;
    case 'shield':
      return <ShieldCheck {...props} />;
    case 'settings':
      return <Settings {...props} />;
    case 'external-link':
      return <ExternalLink {...props} />;
    case 'whatsapp':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
          <path d="M9.5 9.2c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.4.5c-.1.2-.1.3 0 .5.4.8 1.1 1.5 1.9 1.9.2.1.4.1.5 0l.5-.4c.2-.1.4-.1.6 0l1.6.7c.3.1.4.3.4.5v.5c0 .2 0 .4-.4.6-.5.3-1.4.5-2.3.2-1.8-.6-3.7-2.5-4.3-4.3-.3-.9-.1-1.8.2-2.3Z" />
        </svg>
      );
    default:
      return <FileText {...props} />;
  }
};
