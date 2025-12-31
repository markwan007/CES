
export const EXHIBITOR_TAGS = [
  {
    category: "Media & PR",
    options: [
      { id: "media_launch", label_en: "New Product Launch", label_cn: "有新品首发" },
      { id: "media_interview", label_en: "Open for Interviews", label_cn: "接受媒体专访" },
      { id: "media_sample", label_en: "Review Units Available", label_cn: "提供评测样品" },
      { id: "media_embargo", label_en: "Embargoed Info", label_cn: "保密信息" },
      { id: "need_pr_agency", label_en: "Looking for US PR Agency", label_cn: "寻找北美公关代理" }
    ]
  },
  {
    category: "Sales & Distribution",
    options: [
      { id: "need_distributor", label_en: "Looking for Distributors", label_cn: "寻找经销商" },
      { id: "need_retail_buyer", label_en: "Looking for Retail Buyers", label_cn: "寻找零售买手" },
      { id: "need_ecommerce", label_en: "Looking for Amazon Sellers", label_cn: "寻找电商卖家" },
      { id: "b2b_solution", label_en: "B2B / Enterprise Solution", label_cn: "B2B/企业级解决方案" }
    ]
  },
  {
    category: "Supply Chain & Manufacturing",
    options: [
      { id: "need_factory", label_en: "Looking for Manufacturing (OEM/ODM)", label_cn: "寻找代工厂" },
      { id: "offer_factory", label_en: "Offering Manufacturing Services", label_cn: "提供代工服务" }
    ]
  },
  {
    category: "Investment & Growth",
    options: [
      { id: "need_investment", label_en: "Open to Investment", label_cn: "寻求融资" },
      { id: "need_us_support", label_en: "Need US Local Support", label_cn: "寻求美国本地支持" },
      { id: "hosting_event", label_en: "Hosting Networking Event", label_cn: "举办酒会/晚宴" }
    ]
  }
];

export const getTagLabel = (id: string) => {
  for (const cat of EXHIBITOR_TAGS) {
    const found = cat.options.find(opt => opt.id === id);
    if (found) return found.label_en;
  }
  return id;
};

export const getTagColor = (id: string, role?: string) => {
  // Simple highlighting logic
  if (id.includes('media')) return 'bg-black text-white';
  if (id.includes('need_distributor')) return 'bg-black text-white';
  if (id.includes('need_investment')) return 'bg-black text-white';
  return 'bg-gray-200 text-black';
};
