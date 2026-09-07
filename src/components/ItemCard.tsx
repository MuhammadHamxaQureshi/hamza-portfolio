import React, { useState } from 'react';
import {
  Star,
  ShoppingCart,
  Heart,
  Layers,
  Eye,
  Info,
  TrendingUp,
  Briefcase,
  BookOpen,
  FileText,
  Car,
  Wrench,
  CheckCircle2,
  Share2
} from 'lucide-react';
import { Item, RecommendationItem } from '../types';
import { useRecommendationStore } from '../store/useRecommendationStore';

interface ItemCardProps {
  item: Item;
  recommendation?: RecommendationItem;
  variant?: 'compact' | 'standard' | 'carousel';
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  recommendation,
  variant = 'carousel'
}) => {
  const {
    openItemModal,
    trackEvent,
    submitUserRating,
    fetchExplanation,
    currentUserId,
    theme,
    addToCart,
    wishlist,
    toggleWishlist,
    addToCompare,
    compareList
  } = useRecommendationStore();

  const isDark = theme === 'dark';
  const [isHovered, setIsHovered] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(false);

  const isSaved = wishlist.includes(item.id);
  const isCompared = compareList.some(i => i.id === item.id);

  // Industry-specific icon & primary action label
  const getIndustryDetails = () => {
    switch (item.itemTypeId) {
      case 'type_job':
        return {
          icon: Briefcase,
          actionLabel: 'Apply Now',
          secondaryAction: 'Save Job',
          priceLabel: item.attributes?.salary || `$${(item.price || 0).toLocaleString()}/yr`,
          subMeta: item.attributes?.company || 'Top Employer',
          badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
        };
      case 'type_course':
        return {
          icon: BookOpen,
          actionLabel: 'Enroll Now',
          secondaryAction: 'Save Course',
          priceLabel: item.price ? `$${item.price.toFixed(2)}` : 'Free',
          subMeta: `${item.attributes?.durationHours || 20} hrs • ${item.attributes?.level || 'All Levels'}`,
          badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
        };
      case 'type_article':
        return {
          icon: FileText,
          actionLabel: 'Read Article',
          secondaryAction: 'Bookmark',
          priceLabel: `${item.attributes?.readTimeMinutes || 8} min read`,
          subMeta: item.attributes?.publisher || 'Editorial',
          badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
        };
      case 'type_vehicle':
        return {
          icon: Car,
          actionLabel: 'Book Drive',
          secondaryAction: 'Save Vehicle',
          priceLabel: `$${(item.price || 0).toLocaleString()}`,
          subMeta: `${item.attributes?.year || 2024} • ${item.attributes?.mileage || 0} mi`,
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
        };
      case 'type_service':
        return {
          icon: Wrench,
          actionLabel: 'Book Service',
          secondaryAction: 'Save Service',
          priceLabel: `$${(item.price || 0).toLocaleString()}`,
          subMeta: item.attributes?.turnaroundTime || '2-4 Days',
          badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/30'
        };
      default: // Retail Product
        return {
          icon: ShoppingCart,
          actionLabel: 'Add to Cart',
          secondaryAction: 'Add to Wishlist',
          priceLabel: `$${(item.price || 0).toFixed(2)}`,
          subMeta: item.attributes?.brand || 'Brand Direct',
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
        };
    }
  };

  const industry = getIndustryDetails();

  const handleCardClick = () => {
    trackEvent('click', item.id);
    openItemModal(item);
  };

  const handlePrimaryAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(item);
    setActionSuccess(true);
    setTimeout(() => setActionSuccess(false), 2000);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(item.id);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCompare(item);
  };

  const handleExplainClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (recommendation) {
      fetchExplanation(recommendation.id, currentUserId);
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
      className={`group relative flex flex-col ${
        isDark
          ? 'bg-[#0F0F12] border-white/10 hover:border-indigo-500/60 shadow-lg hover:shadow-indigo-950/30'
          : 'bg-white border-slate-200 hover:border-indigo-400 shadow-md hover:shadow-xl hover:shadow-indigo-500/10'
      } border rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer h-full`}
    >
      {/* Top Image Container */}
      <div className={`relative aspect-[16/10] w-full overflow-hidden ${isDark ? 'bg-[#0A0A0B]' : 'bg-slate-100'}`}>
        <img
          src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Gradient Overlay */}
        <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-t from-[#0F0F12] via-transparent to-transparent' : 'bg-gradient-to-t from-black/40 via-transparent to-transparent'}`} />

        {/* Top Badges: Category & Recommendation Score */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
              isDark ? 'border-white/10 bg-[#0A0A0B]/90 text-white/80' : 'border-white/20 bg-white/90 text-slate-800 shadow-sm'
            } backdrop-blur-md`}>
              {item.category}
            </span>

            {recommendation?.recentActivityBoost && (
              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 backdrop-blur-md flex items-center gap-1 shadow-sm">
                <span>⚡</span> Top Pick
              </span>
            )}
          </div>

          {recommendation && (
            <div className={`flex items-center space-x-1 ${
              isDark ? 'bg-[#0A0A0B]/90 border-indigo-500/40 text-indigo-300' : 'bg-white/95 border-indigo-200 text-indigo-600 shadow-md'
            } border px-2.5 py-0.5 rounded-full backdrop-blur-md pointer-events-auto`}>
              <TrendingUp className="w-3 h-3 text-indigo-500" />
              <span className="text-[10px] font-mono font-bold">
                {Math.round(recommendation.score * 100)}%
              </span>
              {recommendation.variant && (
                <span className={`text-[9px] font-mono ${isDark ? 'bg-white/10 text-white' : 'bg-indigo-50 text-indigo-700'} px-1 rounded ml-1 font-bold`}>
                  {recommendation.variant}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Quick Action Overlay (Wishlist, Compare & Explain) */}
        <div className="absolute top-2.5 right-2.5 flex flex-col space-y-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
          <button
            onClick={handleWishlist}
            title={isSaved ? 'Remove from Saved' : 'Save to Wishlist'}
            className={`p-2 rounded-full backdrop-blur-md transition ${
              isSaved
                ? 'bg-rose-500 text-white'
                : isDark
                  ? 'bg-[#0A0A0B]/80 hover:bg-[#0A0A0B] text-white/80 hover:text-rose-400 border border-white/10'
                  : 'bg-white/90 hover:bg-white text-slate-700 hover:text-rose-500 border border-slate-200 shadow-md'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={handleCompare}
            title={isCompared ? 'Item in Comparison' : 'Add to Compare'}
            className={`p-2 rounded-full backdrop-blur-md transition ${
              isCompared
                ? 'bg-indigo-600 text-white'
                : isDark
                  ? 'bg-[#0A0A0B]/80 hover:bg-[#0A0A0B] text-white/80 hover:text-indigo-400 border border-white/10'
                  : 'bg-white/90 hover:bg-white text-slate-700 hover:text-indigo-600 border border-slate-200 shadow-md'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
          </button>

          {recommendation && (
            <button
              onClick={handleExplainClick}
              title="Explain Recommendation Pipeline"
              className={`p-2 rounded-full backdrop-blur-md transition ${
                isDark
                  ? 'bg-[#0A0A0B]/80 hover:bg-indigo-950/80 text-white/80 hover:text-indigo-300 border border-white/10'
                  : 'bg-white/90 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 border border-slate-200 shadow-md'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Bottom Image Meta: Submeta */}
        <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] text-white">
          <span className="font-bold tracking-tight truncate drop-shadow">{industry.subMeta}</span>
          <div className={`flex items-center space-x-1 ${isDark ? 'bg-[#0A0A0B]/80 border-white/10' : 'bg-black/60 border-white/20'} border px-2 py-0.5 rounded-full backdrop-blur-sm`}>
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span className="font-bold text-white text-[10px]">{item.averageRating.toFixed(1)}</span>
            <span className="text-white/70 text-[9px]">({item.ratingCount})</span>
          </div>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        
        <div>
          {/* Title */}
          <h4 className={`font-bold text-sm ${isDark ? 'text-white group-hover:text-indigo-300' : 'text-slate-900 group-hover:text-indigo-600'} transition-colors line-clamp-2 leading-snug`}>
            {item.title}
          </h4>

          {/* Description */}
          <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} line-clamp-2 mt-1.5 leading-relaxed font-medium`}>
            {item.description}
          </p>

          {/* Tags */}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2.5">
              {item.tags.slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                    isDark
                      ? 'text-white/50 bg-white/5 border-white/5'
                      : 'text-slate-500 bg-slate-100 border-slate-200'
                  }`}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Section: Price & Action */}
        <div className={`pt-3 border-t ${isDark ? 'border-white/10' : 'border-slate-100'} flex items-center justify-between gap-2`}>
          <div>
            <span className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'} block font-bold leading-none`}>
              {item.itemTypeId === 'type_article' ? 'Format' : 'Price / Value'}
            </span>
            <span className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-900'} font-mono tracking-tight mt-0.5 block`}>
              {industry.priceLabel}
            </span>
          </div>

          <button
            onClick={handlePrimaryAction}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-[10px] uppercase tracking-wider font-bold transition-all duration-200 ${
              actionSuccess
                ? 'bg-emerald-500 text-black'
                : isDark
                  ? 'bg-white hover:bg-white/90 text-black shadow-md'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20'
            }`}
          >
            {actionSuccess ? (
              <>
                <CheckCircle2 className="w-3 h-3" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <industry.icon className="w-3 h-3" />
                <span>{industry.actionLabel}</span>
              </>
            )}
          </button>
        </div>

      </div>

    </div>
  );
};

