import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'zh';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    // Load from localStorage or default to English
    const saved = localStorage.getItem('ces-language');
    return (saved === 'zh' || saved === 'en') ? saved : 'en';
  });

  useEffect(() => {
    // Save to localStorage when language changes
    localStorage.setItem('ces-language', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translations
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Header
    'header.saved': 'SAVED',
    
    // Home Page
    'home.title': 'CES 2026\nCONNECT',
    'home.subtitle': 'Exhibitors: Get Discovered.',
    'home.search.placeholder': 'Enter your company name...',
    'home.search.button': 'Find My Company',
    'home.or': 'OR',
    'home.visitor.title': 'I am a...',
    'home.visitor.media': 'Media / Press',
    'home.visitor.buyer': 'Buyer / Distributor',
    'home.visitor.service': 'Service / Investor',
    'home.reset': 'Reset Demo Data',
    
    // Visitor Feed
    'feed.media.title': 'Media Feed',
    'feed.distributor.title': 'Distributor Feed',
    'feed.service.title': 'Service Feed',
    'feed.swipe.left': 'SWIPE LEFT',
    'feed.swipe.right': 'SWIPE RIGHT',
    'feed.save': 'SAVE',
    'feed.pass': 'PASS',
    'feed.nomore': 'No more profiles',
    'feed.back': 'Back to Home',
    
    // Exhibitor
    'exhibitor.search.title': 'Find Your Company',
    'exhibitor.search.placeholder': 'Search company name...',
    'exhibitor.claim': 'Claim This Profile',
    'exhibitor.claimed': 'Profile Claimed!',
    'exhibitor.back': 'Back',
    
    // Saved List
    'saved.title': 'My Shortlist',
    'saved.empty': 'No saved profiles yet',
    'saved.browse': 'Browse Profiles',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.back': 'Back',
    
    // Footer
    'footer.copyright': 'CES Lite Connect © 2024',
    'footer.admin': 'Admin Access',
    'footer.admin.active': 'Admin Active (Log Out)',
    'footer.admin.banner': 'Super Admin Mode Active',
    
    // Visitor Feed - Media
    'media.title': 'Media Resource Hub',
    'media.subtitle': 'Filter by press availability',
    'media.home': '< Home',
    'media.saved': 'Saved',
    'media.filter.launch': 'New Product Launch',
    'media.filter.interview': 'Open for Interview',
    'media.filter.sample': 'Review Units Ready',
    'media.filter.embargo': 'Embargoed Info',
    'media.show': 'Show Matching',
    'media.empty': 'No companies match this filter.',
    'media.booth': 'BOOTH',
    'media.email': 'Email',
    'media.whatsapp': 'WhatsApp',
    'media.na': 'N/A',
    
    // Visitor Feed - Distributor
    'distributor.title': 'Buyer Sourcing Hub',
    'distributor.subtitle': 'Filter by Business Model',
    'distributor.back': '< Back',
    'distributor.saved': 'Saved',
    'distributor.filter.seeking': 'Seeking Distributors',
    'distributor.filter.oem': 'OEM / Private Label',
    'distributor.filter.retail': 'Retail / Shelf Ready',
    'distributor.filter.b2b': 'B2B / Enterprise',
    'distributor.show': 'Show Matching',
    'distributor.empty': 'No suppliers match your criteria.',
    'distributor.booth': 'BOOTH',
    'distributor.email': 'Email',
    'distributor.whatsapp': 'WhatsApp',
    'distributor.na': 'N/A',
    'distributor.endlist': 'End of List',
    
    // Visitor Feed - Service
    'service.title': 'Service & Investor Hub',
    'service.subtitle': 'Filter by Exhibitor Needs',
    'service.back': '< Back',
    'service.saved': 'Saved',
    'service.filter.investment': 'Open to Investment',
    'service.filter.factory': 'Need Manufacturing',
    'service.filter.pr': 'Need Marketing / PR',
    'service.filter.ussupport': 'Need US Local Support',
    'service.show': 'Find Potential Clients',
    'service.empty': 'No exhibitors match these needs.',
    'service.booth': 'BOOTH',
    'service.email': 'Email',
    'service.whatsapp': 'WhatsApp',
    'service.na': 'N/A',
    'service.endlist': 'End of List',
    
    // Verification Badge
    'badge.unverified': 'UNVERIFIED',
    
    // Admin Panel
    'admin.title': 'Super Admin Control',
    'admin.status': 'STATUS:',
    'admin.verified': 'VERIFIED OFFICIAL',
    'admin.pending': 'PENDING REVIEW',
    'admin.proof': 'PROOF SUBMITTED:',
    'admin.email': 'EMAIL:',
    'admin.revoke': 'REVOKE VERIFICATION',
    'admin.approve': 'APPROVE & VERIFY',
    
    // Saved List
    'savedlist.back': '< Back',
    'savedlist.title': 'My Shortlist',
    'savedlist.subtitle': 'Saved Exhibitors for later',
    'savedlist.empty': 'No items saved.',
    'savedlist.goadd': 'Go Back to Add Some',
    'savedlist.booth': 'BOOTH',
    'savedlist.email': 'Email',
    'savedlist.whatsapp': 'WhatsApp',
    'savedlist.na': 'N/A',
    'savedlist.clear': 'Clear List',
  },
  zh: {
    // Header
    'header.saved': '已保存',
    
    // Home Page
    'home.title': 'CES 2026\n连接',
    'home.subtitle': '展商：让更多人发现您。',
    'home.search.placeholder': '输入您的公司名称...',
    'home.search.button': '查找我的公司',
    'home.or': '或者',
    'home.visitor.title': '我是...',
    'home.visitor.media': '媒体 / 记者',
    'home.visitor.buyer': '买家 / 经销商',
    'home.visitor.service': '服务商 / 投资人',
    'home.reset': '重置演示数据',
    
    // Visitor Feed
    'feed.media.title': '媒体动态',
    'feed.distributor.title': '经销商动态',
    'feed.service.title': '服务商动态',
    'feed.swipe.left': '向左滑动',
    'feed.swipe.right': '向右滑动',
    'feed.save': '保存',
    'feed.pass': '跳过',
    'feed.nomore': '没有更多档案',
    'feed.back': '返回首页',
    
    // Exhibitor
    'exhibitor.search.title': '查找您的公司',
    'exhibitor.search.placeholder': '搜索公司名称...',
    'exhibitor.claim': '认领此档案',
    'exhibitor.claimed': '档案已认领！',
    'exhibitor.back': '返回',
    
    // Saved List
    'saved.title': '我的收藏',
    'saved.empty': '还没有保存的档案',
    'saved.browse': '浏览档案',
    
    // Common
    'common.loading': '加载中...',
    'common.error': '错误',
    'common.back': '返回',
    
    // Footer
    'footer.copyright': 'CES Lite Connect © 2024',
    'footer.admin': '管理员访问',
    'footer.admin.active': '管理员模式（退出）',
    'footer.admin.banner': '超级管理员模式已激活',
    
    // Visitor Feed - Media
    'media.title': '媒体资源中心',
    'media.subtitle': '按媒体可用性筛选',
    'media.home': '< 首页',
    'media.saved': '已保存',
    'media.filter.launch': '新品发布',
    'media.filter.interview': '开放采访',
    'media.filter.sample': '试用品就绪',
    'media.filter.embargo': '禁发信息',
    'media.show': '显示匹配',
    'media.empty': '没有公司匹配此筛选条件。',
    'media.booth': '展位',
    'media.email': '邮件',
    'media.whatsapp': 'WhatsApp',
    'media.na': '无',
    
    // Visitor Feed - Distributor
    'distributor.title': '采购中心',
    'distributor.subtitle': '按商业模式筛选',
    'distributor.back': '< 返回',
    'distributor.saved': '已保存',
    'distributor.filter.seeking': '寻求经销商',
    'distributor.filter.oem': 'OEM / 自有品牌',
    'distributor.filter.retail': '零售 / 现货',
    'distributor.filter.b2b': 'B2B / 企业',
    'distributor.show': '显示匹配',
    'distributor.empty': '没有供应商符合您的条件。',
    'distributor.booth': '展位',
    'distributor.email': '邮件',
    'distributor.whatsapp': 'WhatsApp',
    'distributor.na': '无',
    'distributor.endlist': '列表结束',
    
    // Visitor Feed - Service
    'service.title': '服务与投资中心',
    'service.subtitle': '按展商需求筛选',
    'service.back': '< 返回',
    'service.saved': '已保存',
    'service.filter.investment': '开放投资',
    'service.filter.factory': '需要制造',
    'service.filter.pr': '需要营销 / PR',
    'service.filter.ussupport': '需要美国本地支持',
    'service.show': '寻找潜在客户',
    'service.empty': '没有展商匹配这些需求。',
    'service.booth': '展位',
    'service.email': '邮件',
    'service.whatsapp': 'WhatsApp',
    'service.na': '无',
    'service.endlist': '列表结束',
    
    // Verification Badge
    'badge.unverified': '未认证',
    
    // Admin Panel
    'admin.title': '超级管理员控制',
    'admin.status': '状态：',
    'admin.verified': '已认证官方',
    'admin.pending': '待审核',
    'admin.proof': '已提交证明：',
    'admin.email': '邮箱：',
    'admin.revoke': '撤销认证',
    'admin.approve': '批准并认证',
    
    // Saved List
    'savedlist.back': '< 返回',
    'savedlist.title': '我的收藏',
    'savedlist.subtitle': '保存的展商列表',
    'savedlist.empty': '还没有保存的项目。',
    'savedlist.goadd': '返回添加一些',
    'savedlist.booth': '展位',
    'savedlist.email': '邮件',
    'savedlist.whatsapp': 'WhatsApp',
    'savedlist.na': '无',
    'savedlist.clear': '清空列表',
  }
};

