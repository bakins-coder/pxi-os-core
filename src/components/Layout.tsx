
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Banknote,
  Menu, X, Bell, LogOut, Search, Bot, Zap, Radio,
  Package, ChefHat, Briefcase, Settings, Shield, BarChart2, BarChart3, Activity, FileText,
  Layers as ProjectIcon, Sparkles, Box, BookOpen, CloudLightning, RefreshCw, AlertTriangle, Building2, Mic, Square, HelpCircle, Calendar,
  ClipboardList, Plane, Fuel, Smartphone, Laptop, ShoppingCart, Target, HeartHandshake, Award, Printer, Share2, Triangle, ShoppingBag, UtensilsCrossed,
  ChevronLeft, ChevronRight, Download
} from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { Role } from '../types';
import { processVoiceCommand } from '../services/ai';
import { useDataStore } from '../store/useDataStore';
import { getIndustryConfig, INDUSTRY_PROFILES } from '../config/industryProfiles';
import { getTerm } from '../utils/terminology';
import { IndustryType } from '../types';
import { ChatWidget } from './ChatWidget';
import { ParadigmWorkspace } from './ParadigmWorkspace';
import { ApiUsageMonitor } from './ApiUsageMonitor';
import { supabase } from '../services/supabase';

const SyncIndicator = () => {
  const { syncStatus, lastSyncError, isSyncing, syncWithCloud, realtimeStatus } = useDataStore();

  const statusColors = {
    'Synced': 'bg-emerald-500',
    'Syncing': 'bg-amber-500 animate-pulse',
    'Error': 'bg-rose-500',
    'Offline': 'bg-slate-500'
  };

  const realtimeColors = {
    'Connected': 'bg-emerald-500',
    'Connecting': 'bg-amber-500 animate-pulse',
    'Disconnected': 'bg-slate-500'
  };

  return (
    <div className="flex items-center gap-2 group relative">
      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusColors[syncStatus]}`}></div>
      <span className="text-[8px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest truncate hidden sm:inline">
        {syncStatus} • RT: {realtimeStatus}
      </span>
      {syncStatus === 'Error' && (
        <AlertTriangle size={10} className="text-rose-400 ml-1" />
      )}
      {lastSyncError && (
        <div className="absolute left-0 top-full mt-2 hidden group-hover:block bg-slate-900 border border-white/10 p-2 rounded shadow-2xl z-50 min-w-[200px]">
          <p className="text-[8px] text-rose-400 font-bold uppercase tracking-widest mb-1">Last Sync Failure</p>
          <p className="text-[9px] text-slate-400 leading-tight">{lastSyncError}</p>
        </div>
      )}
    </div>
  );
};

const ParadigmLogo = ({ brandColor, orgName, isCollapsed, logo }: { brandColor: string, orgName: string, isCollapsed?: boolean, logo?: string }) => {

  return (
    <div className="flex items-center gap-3">
      <div className={`relative ${isCollapsed ? 'w-10 h-10' : 'w-10 h-10'} group shrink-0 transition-all duration-300`}>
        <div className="absolute inset-0 opacity-20 blur-xl group-hover:opacity-40 transition-opacity" style={{ backgroundColor: brandColor }}></div>

        <div className="relative w-full h-full border-2 rounded-xl flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:scale-105 group-hover:rotate-3 shadow-2xl" style={{ borderColor: brandColor }}>
          {logo ? (
            <img src={logo} alt="Logo" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-white/5">
              <Box size={20} style={{ color: brandColor }} className="opacity-40" />
            </div>
          )}
        </div>
      </div>
      {!isCollapsed && (
        <div className="flex flex-col min-w-0 animate-in fade-in zoom-in duration-300 overflow-hidden max-w-[160px] sm:max-w-[185px]">
          <span className="font-black text-sm md:text-base text-white tracking-tight leading-tight mb-0.5 uppercase truncate" title={orgName}>
            {orgName}
          </span>
          <span className="text-[8px] md:text-[9px] uppercase tracking-[0.25em] font-black opacity-70 truncate" style={{ color: brandColor }}>
            {orgName.toLowerCase().includes('xquisite') ? 'Celebrations' : 'Smart Platform'}
          </span>
        </div>
      )}
    </div>
  );
};

export interface NavItem {
  label: string;
  icon: any;
  path: string;
  requiredPermission?: string;
  allowedRoles?: Role[];
  allowedIndustries?: string[];
  profile?: any;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Super Admin', icon: Shield, path: '/super-admin', requiredPermission: 'access:super_admin', allowedRoles: [Role.SUPER_ADMIN] },
  { label: 'IT Console', icon: Building2, path: '/admin/settings', requiredPermission: 'access:it_console', allowedRoles: [Role.ADMIN, Role.SUPER_ADMIN] },
  { label: 'Dashboard', icon: LayoutDashboard, path: '/', requiredPermission: 'access:dashboard', allowedRoles: Object.values(Role).filter((r): r is Role => r !== Role.CUSTOMER) },

  { label: 'Strategic Hub', icon: Sparkles, path: '/executive-hub', requiredPermission: 'access:finance_all', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.SALES] },
  { label: 'Prospecting', icon: Target, path: '/prospecting', requiredPermission: 'access:prospecting', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.SALES, Role.FINANCE_AND_BIZ_DEV_MANAGER] },
  { label: 'Service Hub', icon: Radio, path: '/contact-center', requiredPermission: 'access:contact_center', allowedRoles: [Role.ADMIN, Role.SUPERVISOR, Role.AGENT] },
  { label: 'CRM & Client Management', icon: Users, path: '/crm', requiredPermission: 'access:crm', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.AGENT, Role.SALES, Role.LOGISTICS_OFFICER, Role.EVENT_COORDINATOR, Role.BANQUET_MANAGER, Role.CATERING_OPERATIONS_MANAGER, Role.KITCHEN_OPERATIONS_SUPERVISOR, Role.FINANCE_AND_BIZ_DEV_MANAGER] },
  { label: 'Project Hub', icon: ProjectIcon, path: '/projects', requiredPermission: 'access:projects', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.EVENT_MANAGER, Role.LOGISTICS, Role.LOGISTICS_OFFICER, Role.EVENT_COORDINATOR, Role.BANQUET_MANAGER, Role.CATERING_OPERATIONS_MANAGER, Role.FINANCE_AND_BIZ_DEV_MANAGER] },
  { label: 'Inventory', icon: Package, path: '/inventory', requiredPermission: 'access:inventory', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.SALES, Role.LOGISTICS_OFFICER, Role.EVENT_COORDINATOR, Role.BANQUET_MANAGER, Role.CATERING_OPERATIONS_MANAGER, Role.KITCHEN_MANAGER, Role.KITCHEN_OPERATIONS_SUPERVISOR, Role.FINANCE_AND_BIZ_DEV_MANAGER] },

  // Industry Specific
  { label: 'Orders & Invoicing', icon: ChefHat, path: '/catering', requiredPermission: 'access:catering', allowedIndustries: ['Catering', 'Bakery'], allowedRoles: [Role.ADMIN, Role.MANAGER, Role.SALES, Role.EVENT_MANAGER, Role.EVENT_COORDINATOR, Role.BANQUET_MANAGER, Role.CATERING_OPERATIONS_MANAGER, Role.KITCHEN_MANAGER, Role.KITCHEN_OPERATIONS_SUPERVISOR, Role.FINANCE_AND_BIZ_DEV_MANAGER] },
  { label: 'Flight Ops', icon: Plane, path: '/projects', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.LOGISTICS_OFFICER], allowedIndustries: ['Aviation'] },

  { label: 'Procurement', icon: ShoppingCart, path: '/procurement', requiredPermission: 'access:procurement', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.PROCUREMENT, Role.LOGISTICS, Role.FINANCE] },
  { label: 'Finance', icon: Banknote, path: '/finance', requiredPermission: 'access:finance', allowedRoles: [Role.ADMIN, Role.FINANCE, Role.MANAGER, Role.FINANCE_AND_BIZ_DEV_MANAGER] },
  { label: 'Human Resources', icon: Briefcase, path: '/hr', requiredPermission: 'access:hr', allowedRoles: [Role.ADMIN, Role.HR, Role.HR_MANAGER, Role.MANAGER] },
  { label: 'Requisitions', icon: ClipboardList, path: '/requisitions', requiredPermission: 'access:requisitions', allowedRoles: [Role.SUPER_ADMIN, Role.CEO, Role.ADMIN] },
  { label: 'Automation', icon: Bot, path: '/automation', requiredPermission: 'access:automation', allowedRoles: [Role.ADMIN, Role.MANAGER] },
  { label: 'Analytics', icon: BarChart3, path: '/analytics', requiredPermission: 'access:analytics', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.FINANCE, Role.CATERING_OPERATIONS_MANAGER, Role.FINANCE_AND_BIZ_DEV_MANAGER] },
  { label: 'Reports', icon: FileText, path: '/reports', requiredPermission: 'access:reports', allowedRoles: [Role.ADMIN, Role.MANAGER, Role.FINANCE, Role.SUPERVISOR, Role.AGENT, Role.SALES, Role.CATERING_OPERATIONS_MANAGER, Role.KITCHEN_OPERATIONS_SUPERVISOR, Role.FINANCE_AND_BIZ_DEV_MANAGER] },
  { label: 'User Guides', icon: HelpCircle, path: '/docs', requiredPermission: 'access:docs', allowedRoles: Object.values(Role).filter((r): r is Role => r !== Role.CUSTOMER) },
  { label: 'Team Messages', icon: Zap, path: '/team', requiredPermission: 'access:team_chat', allowedRoles: Object.values(Role).filter((r): r is Role => r !== Role.CUSTOMER) },
  { label: 'Settings', icon: Settings, path: '/settings', allowedRoles: Object.values(Role).filter((r): r is Role => r !== Role.CUSTOMER) },
];

export const BLOCKED_MODULES = [
  'Super Admin',
  'IT Console',
  'Analytics',
  'Prospecting',
  'Strategic Hub',
  'Automation',
  'Finance',
  'Requisitions',
  'Procurement'
] as const;

export const BLOCKED_ITEM_ROLES: Record<string, Role[]> = {
  'Super Admin': [Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  'IT Console': [Role.ADMIN, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  'Analytics': [Role.ADMIN, Role.MANAGER, Role.FINANCE, Role.CATERING_OPERATIONS_MANAGER, Role.FINANCE_AND_BIZ_DEV_MANAGER, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  'Prospecting': [Role.ADMIN, Role.MANAGER, Role.SALES, Role.FINANCE_AND_BIZ_DEV_MANAGER, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  'Strategic Hub': [Role.ADMIN, Role.MANAGER, Role.SALES, Role.CEO, Role.CHAIRMAN, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  'Automation': [Role.ADMIN, Role.MANAGER, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  'Finance': [Role.ADMIN, Role.FINANCE, Role.MANAGER, Role.FINANCE_AND_BIZ_DEV_MANAGER, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  'Requisitions': [Role.SUPER_ADMIN, Role.SYSTEM_ADMIN, Role.CEO, Role.CHAIRMAN, Role.ADMIN],
  'Procurement': [Role.ADMIN, Role.MANAGER, Role.PROCUREMENT, Role.LOGISTICS, Role.FINANCE, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
};

export const BLOCKED_PATH_ROLES: Record<string, Role[]> = {
  '/super-admin': [Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  '/admin/settings': [Role.ADMIN, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  '/analytics': [Role.ADMIN, Role.MANAGER, Role.FINANCE, Role.CATERING_OPERATIONS_MANAGER, Role.FINANCE_AND_BIZ_DEV_MANAGER, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  '/prospecting': [Role.ADMIN, Role.MANAGER, Role.SALES, Role.FINANCE_AND_BIZ_DEV_MANAGER, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  '/executive-hub': [Role.ADMIN, Role.MANAGER, Role.SALES, Role.CEO, Role.CHAIRMAN, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  '/automation': [Role.ADMIN, Role.MANAGER, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  '/finance': [Role.ADMIN, Role.FINANCE, Role.MANAGER, Role.FINANCE_AND_BIZ_DEV_MANAGER, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
  '/requisitions': [Role.SUPER_ADMIN, Role.SYSTEM_ADMIN, Role.CEO, Role.CHAIRMAN, Role.ADMIN],
  '/procurement': [Role.ADMIN, Role.MANAGER, Role.PROCUREMENT, Role.LOGISTICS, Role.FINANCE, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN],
};

export const isPersonnelAuthorizedForModule = (label: string, path: string, role: Role, isSuperAdmin: boolean): boolean => {
  if (isSuperAdmin) return true;
  const allowedRolesForLabel = BLOCKED_ITEM_ROLES[label];
  if (allowedRolesForLabel && !allowedRolesForLabel.includes(role)) {
    return false;
  }
  const allowedRolesForPath = BLOCKED_PATH_ROLES[path];
  if (allowedRolesForPath && !allowedRolesForPath.includes(role)) {
    return false;
  }
  return true;
};

const NavContent = ({ userRole, brandColor, orgName, handleLogout, currentPath, isCollapsed, logo, strictMode, onToggleWorkspace, onToggleCollapse }: { userRole: Role, brandColor: string, orgName: string, handleLogout: () => void, currentPath: string, isCollapsed?: boolean, logo?: string, strictMode: boolean, onToggleWorkspace?: () => void, onToggleCollapse?: () => void }) => {
  const { settings } = useSettingsStore();
  const { user: currentUser } = useAuthStore();
  const effectiveRole = (currentUser?.role as Role) || userRole;
  const isSuperAdminUser = effectiveRole === Role.SUPER_ADMIN || 
                           effectiveRole === Role.SYSTEM_ADMIN || 
                           effectiveRole === Role.CEO || 
                           effectiveRole === Role.CHAIRMAN || 
                           Boolean(currentUser?.isSuperAdmin) || 
                           Boolean(useAuthStore.getState().user?.isSuperAdmin);

  const isOlaitanOrSarah = useMemo(() => {
    const email = (currentUser?.email || '').toLowerCase();
    const staffId = (currentUser?.staffId || '').toUpperCase();
    const name = (currentUser?.name || '').toLowerCase();
    return email.includes('olaitan') || email.includes('sarah') || email.includes('obafunke') || email.includes('mariam') || email.includes('meekaylarh') ||
           email.includes('xq-0011') || email.includes('xq-0012') || email.includes('xq-0013') || email.includes('xq-0015') || email.includes('xq-0016') || email.includes('xq-0005') ||
           staffId === 'XQ-0011' || staffId === 'XQ-0012' || staffId === 'XQ-0013' || staffId === 'XQ-0015' || staffId === 'XQ-0016' || staffId === 'XQ-0005' || staffId === 'EW-S003' ||
           name.includes('olaitan') || name.includes('sarah') || name.includes('obafunke') || name.includes('mariam');
  }, [currentUser]);

  const industryProfiles = useMemo(() => {
    const primary = INDUSTRY_PROFILES[settings.type] || INDUSTRY_PROFILES.General;
    const secondaries = (settings.secondaryTypes || []).map(t => INDUSTRY_PROFILES[t]).filter(Boolean);
    const all = [primary, ...secondaries];
    // De-duplicate by type
    return Array.from(new Map(all.map(p => [p.type, p])).values());
  }, [settings.type, settings.secondaryTypes]);

  const { departmentMatrix, messages } = useDataStore();

  const unreadMessagesCount = messages.filter(m =>
    m.recipientId === currentUser?.id && !m.readAt && m.status !== 'read'
  ).length;

  // Find the exact matrix role that matches the user's assigned role string
  const userMatrixRole = departmentMatrix
    .flatMap(d => d.roles)
    .find(r => r.title === effectiveRole);

  const hasPermission = (required?: string, allowedRoles?: Role[], label?: string, path?: string) => {
    // 1. Executive Bypass: Only True Super Admins and C-Suite
    if (isSuperAdminUser) return true;

    // 2. Universal Block Check for High-Privilege Modules
    if (label && path && !isPersonnelAuthorizedForModule(label, path, effectiveRole, isSuperAdminUser)) {
      return false;
    }

    // 3. Strict Role Gate: If allowedRoles is defined and effectiveRole is not in allowedRoles, DENY IMMEDIATELY.
    // Permissions (e.g. access:reports) must NEVER override an explicit allowedRoles restriction!
    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(effectiveRole)) {
      return false;
    }

    // 4. Operational Kitchen & Staff Boundary Guardrail
    const isKitchenStaff = effectiveRole === Role.KITCHEN_MANAGER || 
                           effectiveRole === Role.KITCHEN_OPERATIONS_SUPERVISOR || 
                           (effectiveRole as string) === 'Kitchen Operations Supervisor' || 
                           isOlaitanOrSarah;
    if (isKitchenStaff) {
      // Forbidden modules for kitchen staff: administrative, IT, executive, financial
      const forbiddenForKitchenPermissions = [
        'access:super_admin', 'access:it_console', 'access:analytics', 'access:finance',
        'access:finance_all', 'access:automation', 'access:contact_center', 'access:requisitions',
        'access:hr', 'access:projects', 'access:prospecting', 'access:procurement'
      ];
      if (required && forbiddenForKitchenPermissions.includes(required)) {
        return false;
      }
      // Operational whitelist
      if (required && ['access:dashboard', 'access:catering', 'access:inventory', 'access:inventory_ingredients', 'access:inventory_offerings', 'access:crm', 'access:reports', 'access:team_chat', 'access:docs', 'access:self_hr'].includes(required)) {
        return true;
      }
    }

    // 5. Permission Tag Check (Prioritize explicit tags from DB / User object)
    const userPermissions = useAuthStore.getState().user?.permissionTags || [];
    if (userPermissions.includes('*')) return true;
    if (required && userPermissions.includes(required)) return true;

    // 5. If no specific permission required and role check already passed, allow
    if (!required) return true;

    // 6. Fallback to Matrix (Static Definition)
    if (userMatrixRole?.permissions?.includes(required)) return true;
    if (userMatrixRole?.permissions?.includes('*')) return true;

    return false;
  };

  const handleOpenAssistant = () => {
    window.dispatchEvent(new CustomEvent('open-assistant'));
  };

  const isMD = ['toksyyb@yahoo.co.uk', 'toxsyyb@yahoo.co.uk'].includes(currentUser?.email?.toLowerCase() || '') ||
    ['SQ-0001', 'XQ-0001'].includes(currentUser?.staffId?.toUpperCase() || '');

  const [hiddenItems, setHiddenItems] = useState<string[]>(() => {
    try {
      if (currentUser?.hiddenMenuItems && currentUser.hiddenMenuItems.length > 0) {
        return currentUser.hiddenMenuItems;
      }
      const emailKey = currentUser?.email ? `hidden-menu-items-${currentUser.email.toLowerCase()}` : null;
      const saved = emailKey ? localStorage.getItem(emailKey) : null;
      if (saved) return JSON.parse(saved);
      if (isMD) {
        return ['Super Admin', 'IT Console', 'Automation', 'Service Hub', 'Strategic Hub', 'Reporting'];
      }
      return [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    const syncHiddenItems = () => {
      try {
        if (currentUser?.hiddenMenuItems && currentUser.hiddenMenuItems.length > 0) {
          setHiddenItems(currentUser.hiddenMenuItems);
          return;
        }
        const emailKey = currentUser?.email ? `hidden-menu-items-${currentUser.email.toLowerCase()}` : null;
        const saved = emailKey ? localStorage.getItem(emailKey) : null;
        if (saved) {
          setHiddenItems(JSON.parse(saved));
        } else if (isMD) {
          setHiddenItems(['Super Admin', 'IT Console', 'Automation', 'Service Hub', 'Strategic Hub', 'Reporting']);
        } else {
          setHiddenItems([]);
        }
      } catch (e) {
        setHiddenItems([]);
      }
    };

    syncHiddenItems();
    window.addEventListener('hidden-items-changed', syncHiddenItems);
    return () => window.removeEventListener('hidden-items-changed', syncHiddenItems);
  }, [currentUser?.email, currentUser?.hiddenMenuItems, isMD]);

  const [isCustomizing, setIsCustomizing] = useState(false);

  const availableItems = useMemo(() => {
    let items: NavItem[] = NAV_ITEMS.flatMap(item => {
      if (item.label === 'Orders & Invoicing') {
        const matchingProfiles = industryProfiles.filter(profile =>
          ['Catering', 'Bakery'].includes(profile.type) && profile.features?.showFulfillment
        );
        return matchingProfiles.map(profile => ({
          ...item,
          label: profile.nomenclature.fulfillment.navLabel,
          icon: profile.ui.fulfillmentIcon || item.icon,
          path: profile.type === 'Catering' ? '/catering' : (profile.type === 'Bakery' ? '/bakery' : (profile.type === 'Retail' ? '/retail' : item.path)),
          profile
        }));
      }
      return [item];
    }).filter(i => {
      // Dynamic Feature Check
      if (i.label === 'Flight Ops' && settings.type !== 'Aviation') return false;

      // Industry Check
      if (i.allowedIndustries && !i.allowedIndustries.includes(settings.type)) return false;

      // Role Check
      if (!hasPermission(i.requiredPermission, i.allowedRoles, i.label, i.path)) return false;

      // Universal Block Check for 9 high-privilege items
      if (!isPersonnelAuthorizedForModule(i.label, i.path, effectiveRole, isSuperAdminUser)) return false;

      return true;
    });

    // Add API Diagnostics only for true Super Admins
    if (isSuperAdminUser) {
      items.push({
        label: 'API Diagnostics',
        icon: Activity,
        path: '#',
        allowedRoles: [Role.SUPER_ADMIN]
      });
    }

    const allStaffRoles: Role[] = Object.values(Role).filter((r): r is Role => r !== Role.CUSTOMER);

    items.push({
      label: 'Intelligent Assistant',
      icon: Sparkles,
      path: '#',
      allowedRoles: allStaffRoles
    });

    items.push({
      label: 'Instant Install',
      icon: Download,
      path: '#',
      allowedRoles: allStaffRoles
    });

    items.push({
      label: 'Reset App',
      icon: RefreshCw,
      path: '#',
      allowedRoles: allStaffRoles
    });

    // Universal filter: unconditionally strip any blocked modules for unauthorized personnel
    items = items.filter(it => isPersonnelAuthorizedForModule(it.label, it.path, effectiveRole, isSuperAdminUser));

    const isKitchenStaff = effectiveRole === Role.KITCHEN_MANAGER || 
                           effectiveRole === Role.KITCHEN_OPERATIONS_SUPERVISOR || 
                           (effectiveRole as string) === 'Kitchen Operations Supervisor' || 
                           isOlaitanOrSarah;
    if (isKitchenStaff) {
      const forbiddenForKitchen = [
        'Super Admin', 'IT Console', 'Analytics', 'Prospecting', 'Strategic Hub',
        'Service Hub', 'Requisitions', 'Automation', 'Finance', 'Human Resources',
        'HR', 'Project Hub', 'Procurement', 'Flight Ops', 'API Diagnostics'
      ];
      items = items.filter(it => !forbiddenForKitchen.includes(it.label));
    }

    return items;
  }, [industryProfiles, settings.type, effectiveRole, isSuperAdminUser, currentUser, isOlaitanOrSarah]);

  const visibleItems = useMemo(() => {
    let items = availableItems.filter(item => !hiddenItems.includes(item.label));

    // Universal filter: unconditionally strip any blocked modules for unauthorized personnel
    items = items.filter(item => isPersonnelAuthorizedForModule(item.label, item.path, effectiveRole, isSuperAdminUser));

    const isKitchenStaff = effectiveRole === Role.KITCHEN_MANAGER || 
                           effectiveRole === Role.KITCHEN_OPERATIONS_SUPERVISOR || 
                           (effectiveRole as string) === 'Kitchen Operations Supervisor' || 
                           isOlaitanOrSarah;
    if (isKitchenStaff) {
      const restricted = [
        'Super Admin', 'IT Console', 'Analytics', 'Prospecting', 'Strategic Hub',
        'Service Hub', 'Requisitions', 'Automation', 'Finance', 'Human Resources',
        'HR', 'Project Hub', 'Procurement', 'Flight Ops', 'API Diagnostics'
      ];
      const restrictedPaths = [
        '/super-admin', '/admin/settings', '/analytics', '/prospecting', '/executive-hub',
        '/contact-center', '/requisitions', '/automation', '/finance', '/hr',
        '/projects', '/procurement'
      ];
      items = items.filter(item => !restricted.includes(item.label) && !restrictedPaths.includes(item.path));
    }
    return items;
  }, [availableItems, hiddenItems, isOlaitanOrSarah, effectiveRole, isSuperAdminUser]);

  return (
    <div className="flex flex-col h-full bg-[#020617]">
      <div className={`p-8 mb-4 flex items-center justify-between ${isCollapsed ? 'justify-center px-4' : ''}`}>
        <ParadigmLogo brandColor={brandColor} orgName={orgName} isCollapsed={isCollapsed} logo={settings.logo} />
        {!isCollapsed && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-all shrink-0 ml-3 shadow-lg flex items-center justify-center"
            title="Collapse Sidebar"
          >
            <ChevronLeft size={18} />
          </button>
        )}
      </div>

      {(currentUser?.email?.toLowerCase() === 'tomiwab@hotmail.com' || currentUser?.companyId === '4376c123-01c9-4a92-9675-8123456789ab') && onToggleWorkspace && !isCollapsed && (
        <div className="px-6 mb-4">
          <button 
            type="button"
            onClick={onToggleWorkspace}
            className="w-full py-3.5 bg-gradient-to-r from-purple-900/40 to-orange-900/40 border border-orange-500/30 text-orange-400 rounded-xl font-black uppercase tracking-wider text-[9px] hover:border-orange-500/60 hover:text-white transition-all flex items-center justify-center gap-2 animate-pulse"
          >
            <Zap size={12} className="text-orange-400 shrink-0" />
            Ajapasworld Workspace
          </button>
        </div>
      )}

      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto hide-scrollbar">
        {visibleItems.filter(item => !['API Diagnostics', 'Intelligent Assistant', 'Instant Install', 'Reset App'].includes(item.label)).map(item => {
          const config = getIndustryConfig(settings.type);
          const isActive = currentPath === item.path;
          
          let DisplayIcon = item.icon;
          let displayLabel = item.label;

          // Dynamic overrides for industry-specific items
          if (item.path === '/catering') {
            DisplayIcon = config.ui.fulfillmentIcon || ChefHat;
            displayLabel = config.nomenclature.fulfillment.navLabel || 'Orders & Invoicing';
          }

          return (
            <Link
              key={`${item.path}-${item.label}`}
              to={item.path}
              className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all group relative ${isActive
                ? 'bg-white/5 border-l-2'
                : 'text-slate-500 hover:bg-white/5 hover:text-white'
                }`}
              style={isActive ? { borderColor: brandColor, color: brandColor } : {}}
              title={isCollapsed ? displayLabel : undefined}
            >
              <div className={`flex items-center ${isCollapsed ? 'justify-center w-full' : 'space-x-3 min-w-0'}`}>
                <DisplayIcon size={18} className={isActive ? 'shrink-0' : 'text-slate-600 group-hover:text-white shrink-0'} />
                {!isCollapsed && (
                  <span className={`text-[10px] uppercase tracking-widest truncate animate-in fade-in ${isActive ? 'font-black' : 'font-bold'}`}>{displayLabel}</span>
                )}
                {isCollapsed && (
                  <span className="absolute left-full ml-4 px-3 py-2 bg-slate-900 border border-white/10 text-white text-[10px] uppercase tracking-widest font-black rounded-xl opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none transition-all duration-200 whitespace-nowrap z-[9999] shadow-2xl shadow-black/80">
                    {displayLabel}
                  </span>
                )}
              </div>

              {item.label === 'Team Messages' && unreadMessagesCount > 0 && (
                <div className="relative flex items-center justify-center">
                  <div className="absolute inset-0 animate-ping rounded-full opacity-40 bg-emerald-400" style={{ backgroundColor: brandColor }}></div>
                  <div className="relative min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[9px] font-black text-[#020617] shadow-lg" style={{ backgroundColor: brandColor }}>
                    {unreadMessagesCount}
                  </div>
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      <div className={`p-4 mt-auto border-t border-white/5 flex ${isCollapsed ? 'flex-col items-center gap-4' : 'flex-col'}`}>
        {isCollapsed && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center p-3 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-all group shrink-0 mb-4 shadow-lg"
            title="Expand Sidebar"
          >
            <ChevronRight size={18} className="text-slate-300 group-hover:text-white" />
          </button>
        )}
        <button
          onClick={() => setIsCustomizing(true)}
          className={`w-full flex items-center transition-all group border border-dashed border-white/10 text-slate-500 hover:bg-white/5 hover:text-white mb-2 ${isCollapsed ? 'p-3 justify-center rounded-xl w-auto shrink-0' : 'space-x-3 px-4 py-2.5 rounded-xl'}`}
          title="Customize Menu"
        >
          <Settings size={14} className="text-slate-600 group-hover:text-white shrink-0" />
          {!isCollapsed && <span className="text-[10px] uppercase tracking-widest font-bold">Customize Menu</span>}
        </button>

        {!strictMode && !hiddenItems.includes('Intelligent Assistant') && (
          <button
            onClick={handleOpenAssistant}
            className={`w-full text-left bg-white/5 rounded-2xl border border-white/5 group transition-colors hover:bg-white/10 ${isCollapsed ? 'p-3 flex justify-center items-center shrink-0 w-auto' : 'p-4 mb-4'}`}
            title="Intelligent Assistant"
          >
            <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2 mb-2'}`}>
              <Sparkles size={14} className="text-slate-400 group-hover:text-indigo-400 transition-colors shrink-0" />
              {!isCollapsed && <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 transition-all">Intelligent Assistant</span>}
            </div>
            {!isCollapsed && <p className="text-[10px] text-slate-500 leading-tight uppercase font-bold tracking-tighter italic transition-all">"Awaiting neural command..."</p>}
          </button>
        )}
        {strictMode && !isCollapsed && (
          <div className="bg-slate-900/50 p-4 mb-4 rounded-2xl border border-white/5 border-dashed text-center">
            <p className="text-[8px] font-black uppercase tracking-widest text-slate-600">Manual Mode Active</p>
          </div>
        )}
        {!hiddenItems.includes('Reset App') && (
          <button
            onClick={() => import('../services/clear_cache').then(m => m.clearAllClientCache())}
            className={`w-full flex items-center transition-all group border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 hover:text-rose-400 ${isCollapsed ? 'p-3 justify-center rounded-2xl w-auto shrink-0 mb-0' : 'space-x-3 px-4 py-3 rounded-xl mb-2'}`}
            title="Reset App"
          >
            <RefreshCw size={18} className="text-rose-500 group-hover:text-rose-400 shrink-0" />
            {!isCollapsed && <span className="text-xs font-black uppercase tracking-widest animate-in fade-in">Reset App</span>}
          </button>
        )}
        <button
          onClick={handleLogout}
          className={`w-full flex items-center transition-all group text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 ${isCollapsed ? 'p-3 justify-center rounded-2xl w-auto shrink-0' : 'space-x-3 px-4 py-3 rounded-xl'}`}
          title="Sign Out"
        >
          <LogOut size={18} className="text-slate-600 group-hover:text-rose-400 shrink-0" />
          {!isCollapsed && <span className="text-xs font-black uppercase tracking-widest animate-in fade-in">Sign Out</span>}
        </button>
      </div>

      {isCustomizing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md p-6 bg-[#090d16] border border-white/10 rounded-2xl shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Customize Menu</h3>
                <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">Toggle items to show/hide in your left tab</p>
              </div>
              <button
                onClick={() => setIsCustomizing(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-white/10">
              {availableItems.map(item => {
                const isHidden = hiddenItems.includes(item.label);
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.label}
                    onClick={() => {
                      const updated = isHidden
                        ? hiddenItems.filter(h => h !== item.label)
                        : [...hiddenItems, item.label];
                      setHiddenItems(updated);
                      if (currentUser?.email) {
                        localStorage.setItem(`hidden-menu-items-${currentUser.email.toLowerCase()}`, JSON.stringify(updated));
                      }
                      localStorage.setItem('hidden-menu-items-default', JSON.stringify(updated));
                      
                      if (currentUser) {
                        useAuthStore.getState().setUser({
                          ...currentUser,
                          hiddenMenuItems: updated
                        });
                        if (supabase) {
                          supabase.auth.updateUser({
                            data: { hidden_menu_items: updated }
                          }).catch(err => console.error('[Customizer] DB sync failed:', err));
                        }
                      }
                      
                      window.dispatchEvent(new Event('hidden-items-changed'));
                    }}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer border border-white/5 group"
                  >
                    <div className="flex items-center space-x-3">
                      <IconComponent size={16} className="text-slate-400 group-hover:text-white transition-colors" />
                      <span className="text-[11px] font-bold uppercase tracking-widest text-slate-200 group-hover:text-white transition-colors">{item.label}</span>
                    </div>
                    <div 
                      className={`w-9 h-5 rounded-full p-0.5 transition-all duration-300 ${!isHidden ? 'bg-emerald-500' : 'bg-slate-700'}`}
                      style={{ backgroundColor: !isHidden ? brandColor : undefined }}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition-all duration-300 shadow-md ${!isHidden ? 'translate-x-4' : 'translate-x-0'}`} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-white/5">
              <button
                onClick={() => {
                  setHiddenItems([]);
                  if (currentUser?.email) {
                    localStorage.removeItem(`hidden-menu-items-${currentUser.email.toLowerCase()}`);
                  }
                  localStorage.removeItem('hidden-menu-items-default');
                  
                  if (currentUser) {
                    useAuthStore.getState().setUser({
                      ...currentUser,
                      hiddenMenuItems: []
                    });
                    if (supabase) {
                      supabase.auth.updateUser({
                        data: { hidden_menu_items: [] }
                      }).catch(err => console.error('[Customizer] DB sync reset failed:', err));
                    }
                  }
                  
                  window.dispatchEvent(new Event('hidden-items-changed'));
                }}
                className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-all"
              >
                Reset Defaults
              </button>
              <button
                onClick={() => setIsCustomizing(false)}
                className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-[#020617] rounded-xl transition-all hover:opacity-90"
                style={{ backgroundColor: brandColor }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const Layout: React.FC<{ children: React.ReactNode; userRole: Role }> = ({ children, userRole }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { settings, strictMode } = useSettingsStore();
  const { user: currentUser, logout } = useAuthStore();
  const AJAPASWORLD_ORG_ID = '4376c123-01c9-4a92-9675-8123456789ab';
  const isAjapasUser = currentUser?.companyId === AJAPASWORLD_ORG_ID;
  const [activeWorkspace, setActiveWorkspace] = useState<'xquisite' | 'ajapasworld'>(
    isAjapasUser ? 'ajapasworld' : 'xquisite'
  );

  const [showUsageMonitor, setShowUsageMonitor] = useState(true);

  useEffect(() => {
    const checkMonitorVisibility = () => {
      try {
        if (currentUser?.hiddenMenuItems) {
          setShowUsageMonitor(currentUser.hiddenMenuItems.includes('Show API Diagnostics'));
          return;
        }
        const emailKey = currentUser?.email ? `hidden-menu-items-${currentUser.email.toLowerCase()}` : null;
        const defaultKey = 'hidden-menu-items-default';
        const saved = (emailKey && localStorage.getItem(emailKey)) || localStorage.getItem(defaultKey);
        const hiddenList = saved ? JSON.parse(saved) : [];
        setShowUsageMonitor(hiddenList.includes('Show API Diagnostics'));
      } catch (e) {
        setShowUsageMonitor(false);
      }
    };
    checkMonitorVisibility();
    window.addEventListener('hidden-items-changed', checkMonitorVisibility);
    return () => window.removeEventListener('hidden-items-changed', checkMonitorVisibility);
  }, [currentUser]);

  // Sync workspace with user context reactively (e.g. after SuperAdmin context switch)
  useEffect(() => {
    if (currentUser?.companyId === AJAPASWORLD_ORG_ID) {
      setActiveWorkspace('ajapasworld');
    } else if (currentUser?.companyId && currentUser.companyId !== AJAPASWORLD_ORG_ID) {
      setActiveWorkspace('xquisite');
    }
  }, [currentUser?.companyId]);

  const isXquisiteOrg = currentUser?.companyId === '10959119-72e4-4e57-ba54-923e36bba6a6' || 
                        currentUser?.companyId === 'xquisite-id' || 
                        activeWorkspace === 'xquisite' ||
                        ['toksyyb@yahoo.co.uk', 'toxsyyb@yahoo.co.uk'].includes(currentUser?.email?.toLowerCase() || '') ||
                        settings.name?.toLowerCase().includes('xquisite');

  const brandColor = isXquisiteOrg 
    ? (settings.brandColor && settings.brandColor !== '#f37021' ? settings.brandColor : '#00ff9d')
    : (settings.brandColor || '#00ff9d');

  const orgName = isXquisiteOrg 
    ? (settings.name && settings.name !== 'Paradigm-Xi' && settings.name !== 'Platform' ? settings.name : 'Xquisite Celebrations Limited')
    : (settings.name || 'Platform');

  const effectiveLogo = isXquisiteOrg
    ? (settings.logo || '/xquisite-logo.png')
    : settings.logo;

  const location = useLocation();
  const navigate = useNavigate();

  const handleSwitchWorkspace = (workspace: 'xquisite' | 'ajapasworld') => {
    if (currentUser) {
      const targetOrgId = workspace === 'ajapasworld' 
        ? AJAPASWORLD_ORG_ID
        : '10959119-72e4-4e57-ba54-923e36bba6a6';
      
      useAuthStore.getState().setUser({ ...currentUser, companyId: targetOrgId });
      useSettingsStore.getState().reset();
      useDataStore.getState().reset();
      
      setTimeout(() => {
        window.location.hash = '/';
        window.location.reload();
      }, 100);
    } else {
      setActiveWorkspace(workspace);
    }
  };

  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Profile Dropdown State
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Mobile Simulator State
  const [showMobileSimulator, setShowMobileSimulator] = useState(false);
  const [simulatorScale, setSimulatorScale] = useState(1);
  const isIframe = window.self !== window.top;

  // Click Outside Handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
  };

  const toggleVoiceCommand = async () => {
    if (isVoiceActive) {
      mediaRecorderRef.current?.stop();
      setIsVoiceActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];
        recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
        recorder.onstop = async () => {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.readAsDataURL(blob);
          reader.onloadend = async () => {
            const base64 = (reader.result as string).split(',')[1];
            setIsProcessing(true);
            setVoiceFeedback("Analyzing instruction...");
            const result = await processVoiceCommand(base64, 'audio/webm', `Current Screen: ${location.pathname}`);
            if (result.intent === 'navigate' && result.data?.path) navigate(result.data.path);
            setVoiceFeedback(result.feedback || "Command completed.");
            setTimeout(() => { setIsProcessing(false); setVoiceFeedback(''); }, 3000);
          };
        };
        recorder.start();
        setIsVoiceActive(true);
        setVoiceFeedback("Listening for instructions...");
      } catch (err) { alert("Microphone hardware link failed."); }
    }
  };

  const formattedDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date());

  if (activeWorkspace === 'ajapasworld') {
    return (
      <ParadigmWorkspace 
        onSwitchWorkspace={() => handleSwitchWorkspace('xquisite')} 
        adminEmail={currentUser?.email || ''} 
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#020617]">
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {!isIframe && (
          <aside className={`hidden md:flex flex-col bg-[#020617] border-r border-white/5 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-24' : 'w-72'} fixed inset-y-0 left-0 z-50`}>
            <NavContent
              userRole={userRole}
              brandColor={brandColor}
              orgName={orgName}
              handleLogout={handleLogout}
              currentPath={location.pathname}
              isCollapsed={isSidebarCollapsed}
              logo={effectiveLogo}
              strictMode={strictMode}
              onToggleWorkspace={() => handleSwitchWorkspace('ajapasworld')}
              onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            />
          </aside>
        )}

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#020617]/80 backdrop-blur-sm md:hidden animate-in fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* MOBILE SIMULATOR OVERLAY */}
      {showMobileSimulator && !isIframe && (
        <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col animate-in fade-in duration-300">
          {/* Fixed Header Controls */}
          <div className="flex-none flex items-center justify-between p-6 border-b border-white/10 bg-slate-950/50 backdrop-blur-sm z-50">
            <div className="flex items-center gap-4 text-white">
              <div className="p-2 bg-white/10 rounded-full"><Smartphone size={20} className="text-[#00ff9d]" /></div>
              <div>
                <h2 className="text-lg font-black uppercase tracking-tight">Mobile Simulator</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest hidden sm:block">Previewing: {location.pathname}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSimulatorScale(s => s === 1 ? 0.85 : 1)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all border border-white/10"
              >
                {simulatorScale === 1 ? 'Fit Screen' : '100%'}
              </button>
              <button
                onClick={() => setShowMobileSimulator(false)}
                className="px-6 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg hover:shadow-rose-500/25 flex items-center gap-2"
              >
                <X size={14} /> Close Preview
              </button>
            </div>
          </div>

          {/* Scrollable Phone Area */}
          <div className="flex-1 overflow-y-auto flex flex-col items-center py-10 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
            <div
              className="transition-transform duration-300 origin-top shrink-0"
              style={{ transform: `scale(${simulatorScale})`, marginBottom: simulatorScale === 1 ? 0 : '-100px' }}
            >
              <div className="relative w-[375px] h-[812px] bg-slate-900 rounded-[3rem] border-8 border-slate-800 shadow-2xl overflow-hidden ring-4 ring-slate-950">
                {/* Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-slate-950 rounded-b-2xl z-20"></div>

                <iframe
                  src={window.location.href}
                  className="w-full h-full bg-white text-slate-900"
                  title="Mobile Preview"
                />

                {/* Home Indicator */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-950/20 rounded-full z-20 pointer-events-none"></div>
              </div>
            </div>
            <p className="mt-8 text-slate-500 text-[10px] font-black uppercase tracking-widest shrink-0 pb-10">Interactive Preview • iPhone Dimensions</p>
          </div>
        </div>
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#020617] transform transition-transform duration-300 ease-in-out md:hidden ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <NavContent userRole={userRole} brandColor={brandColor} orgName={orgName} handleLogout={handleLogout} currentPath={location.pathname} logo={effectiveLogo} strictMode={strictMode} onToggleWorkspace={() => handleSwitchWorkspace('ajapasworld')} />
      </aside>

      <div className={`flex-1 flex flex-col min-h-screen w-full overflow-x-hidden transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'md:ml-24' : 'md:ml-72'}`}>
        <header className="sticky top-0 z-40 bg-[#020617]/80 backdrop-blur-xl h-12 md:h-14 flex items-center px-4 md:px-8 justify-between border-b border-white/5 w-full">
          <div className="flex items-center gap-4 md:gap-6 min-w-0">
            <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 text-slate-500 hover:bg-slate-800 rounded-lg shrink-0"><Menu size={24} /></button>
            <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="hidden md:flex p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all" title="Toggle Sidebar"><Menu size={24} /></button>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 truncate hidden md:block">Date: {formattedDate}</span>
              <SyncIndicator />
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <div className="relative">
              {voiceFeedback && (
                <div className="absolute right-0 top-12 bg-[#00ff9d] text-slate-950 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap shadow-2xl animate-in zoom-in slide-in-from-top-2 z-50">
                  {voiceFeedback}
                </div>
              )}
              {!strictMode && (
                <button
                  onClick={toggleVoiceCommand}
                  disabled={isProcessing}
                  className={`p-2.5 md:p-3 rounded-2xl transition-all active:scale-90 border flex items-center gap-2 ${isVoiceActive ? 'bg-rose-500 border-rose-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]' : isProcessing ? 'bg-slate-800 border-white/10 text-[#00ff9d]' : 'bg-white/5 border-white/5 text-slate-400 hover:text-[#00ff9d]'}`}
                >
                  {isProcessing ? <RefreshCw className="animate-spin" size={18} /> : isVoiceActive ? <Square size={18} className="fill-white" /> : <Mic size={18} />}
                  <span className="hidden lg:block text-[9px] font-black uppercase tracking-widest">{isVoiceActive ? 'Stop' : 'Voice Assist'}</span>
                </button>
              )}
            </div>

            {!isIframe && (
              <button
                onClick={() => setShowMobileSimulator(true)}
                className="hidden md:flex p-2.5 text-slate-500 hover:bg-white/5 hover:text-[#00ff9d] rounded-xl transition-all active:scale-90 items-center gap-2 group"
                title="Mobile Simulator"
              >
                <Smartphone size={20} />
                <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-[10px] font-black uppercase tracking-widest whitespace-nowrap">Mobile View</span>
              </button>
            )}

            <button onClick={() => navigate('/docs')} className="hidden sm:flex p-2.5 text-slate-500 hover:bg-white/5 rounded-xl transition-all active:scale-90" title="Knowledge Base"><HelpCircle size={20} /></button>
            <button className="p-2.5 text-slate-500 hover:bg-white/5 rounded-xl relative transition-all active:scale-90"><Bell size={20} /><span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full border-2 border-[#020617]" style={{ backgroundColor: brandColor }}></span></button>

            <div className="flex items-center gap-2 md:gap-4 shrink-0 relative">
              {/* ... voice and other icons ... */}

              {/* Profile Dropdown Area */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-3 ml-2 hover:bg-white/5 p-1.5 pr-3 rounded-2xl transition-all group"
                >
                  <div className="text-right hidden xl:block min-w-0">
                    <p className="text-xs font-black text-white leading-none uppercase tracking-tight truncate">{currentUser?.name}</p>
                    <p className="text-[9px] font-bold uppercase mt-1 opacity-70 truncate" style={{ color: brandColor }}>{userRole}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl border-2 shadow-md overflow-hidden bg-slate-800 shrink-0 transition-all ${isProfileOpen ? 'border-white' : 'border-white/10 group-hover:border-white/30'}`}>
                    <img src={currentUser?.avatar} className="w-full h-full object-cover" alt="Profile" />
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isProfileOpen && (
                  <div className="absolute right-0 top-full mt-4 w-72 bg-[#020617] border border-white/10 rounded-3xl shadow-2xl p-6 z-50 animate-in fade-in slide-in-from-top-2">
                    {/* Dropdown Header */}
                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/5">
                      <div className="w-14 h-14 rounded-2xl border-2 border-white/10 overflow-hidden shrink-0">
                        <img src={currentUser?.avatar} className="w-full h-full object-cover" alt="Profile" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight">{currentUser?.name}</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest truncate max-w-[140px]">{currentUser?.email}</p>
                        <span className="inline-block mt-2 px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-[8px] font-black uppercase tracking-widest text-[#00ff9d]">
                          {userRole}
                        </span>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="space-y-2">
                      <Link
                        to="/settings"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 w-full p-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all group"
                      >
                        <Settings size={16} className="group-hover:text-[#00ff9d] transition-colors" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Global Settings</span>
                      </Link>

                      <button
                        onClick={() => { setIsProfileOpen(false); handleLogout(); }}
                        className="flex items-center gap-3 w-full p-3 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all group"
                      >
                        <LogOut size={16} className="group-hover:text-rose-500 transition-colors" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Sign Out</span>
                      </button>
                    </div>

                    {/* Footer Stats / Fluff */}
                    <div className="mt-6 pt-4 border-t border-white/5 flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-slate-600">
                      <span>Session ID: {currentUser?.id?.slice(0, 8)}</span>
                      <span className="text-[#00ff9d]">Secure</span>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </header>

        <main className="flex-1 p-2 md:p-3 pb-8 md:pb-3 transition-all duration-300 bg-[#020617] w-full overflow-x-hidden">
          <div className="max-w-[1600px] mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
    {showUsageMonitor && <ApiUsageMonitor isSidebarCollapsed={isSidebarCollapsed} />}
    <ChatWidget />
  </div>
);
};

