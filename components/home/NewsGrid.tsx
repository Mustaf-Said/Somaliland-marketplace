"use client";

import Link from "next/link";
import { createPageUrl } from "@/utils";
import { Clock, ArrowRight, X } from "lucide-react";
import { motion } from "framer-motion";
import moment from "moment";
import { useEffect, useState } from "react";

function getYouTubeId(url: string | null | undefined) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

function splitContent(text: string | null | undefined) {
  if (!text) return { summary: "", rest: "" };
  const parts = text.split("\n\n");
  if (parts.length > 1) {
    return {
      summary: parts[0].replace(/<[^>]*>/g, "").trim(),
      rest: parts.slice(1).join("\n\n").trim(),
    };
  }
  return {
    summary: text.replace(/<[^>]*>/g, "").trim(),
    rest: "",
  };
}

function RelativeTime({ date }: { date?: string | null }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!date) {
    return <>Recently</>;
  }

  if (!mounted) {
    return <>Recently</>;
  }

  return <>{moment(date).fromNow()}</>;
}

function NewsCard({ article, index, onClick }: { article: any; index: number; onClick: () => void }) {
  const isVideo = !!article.video_url;
  const youtubeId = getYouTubeId(article.video_url);
  const { summary } = splitContent(article.content || article.description);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      onClick={onClick}
      className="group bg-[var(--bg-card)] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-[var(--border)] cursor-pointer"
    >
      <div className="relative overflow-hidden aspect-[16/10]">
        {isVideo && youtubeId ? (
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${youtubeId}`}
            title={article.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <img
            src={article.image || "https://images.unsplash.com/photo-1504711434969-e33886168d6c?w=600"}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <div className="absolute top-3 left-3 pointer-events-none">
          <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white rounded-full ${article.tagColor || "bg-slate-700"}`}>
            {article.tag}
          </span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-bold text-[var(--text-primary)] line-clamp-2 mb-2 group-hover:text-amber-600 transition-colors">
          {article.title}
        </h3>
        {summary && (
          <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-3">{summary}</p>
        )}
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <RelativeTime date={article.date} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ArticleModal({ article, onClose }: { article: any; onClose: () => void }) {
  const { summary, rest } = splitContent(article.content || article.description);
  const isVideo = !!article.video_url;
  const youtubeId = getYouTubeId(article.video_url);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[var(--bg-card)] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[var(--border)]"
      >
        <div className="sticky top-0 bg-[var(--bg-card)] flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-bold text-[var(--text-primary)] flex-1">Article</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[var(--bg-secondary)] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          {isVideo && youtubeId ? (
            /* VIDEO ARTICLE */
            <>
              <div className="w-full aspect-video rounded-xl overflow-hidden mb-6">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${youtubeId}`}
                  title={article.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <h1 className="text-2xl md:text-3xl font-black mb-4 text-[var(--text-primary)]">{article.title}</h1>
              <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap mb-6">{summary}</p>
            </>
          ) : (
            /* TEXT ARTICLE */
            <>
              {article.image && (
                <img src={article.image} alt={article.title} className="w-full rounded-xl mb-6 max-h-80 object-cover" />
              )}
              <h1 className="text-2xl md:text-3xl font-black mb-4 text-[var(--text-primary)]">{article.title}</h1>
              <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap mb-2">{summary}</p>
              {rest && (
                <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap mb-6">{rest}</p>
              )}
            </>
          )}
          <div className="flex items-center gap-4 mt-6 text-sm text-[var(--text-secondary)]">
            <span className={`px-2 py-1 rounded-full text-white text-xs font-bold ${article.tagColor || "bg-slate-700"}`}>
              {article.tag}
            </span>
            {article.date && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <RelativeTime date={article.date} />
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

type NewsGridProps = {
  title: string;
  articles: any[];
  viewAllPage?: string;
  tagColor?: string;
  opinions?: OpinionItem[];
  showOpinionPanel?: boolean;
};

type OpinionItem = {
  id: number;
  title: string;
  content?: string;
  authorName: string;
  authorPhoto: string;
  date: string;
};

function OpinionModal({ opinion, onClose }: { opinion: OpinionItem; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[var(--bg-card)] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[var(--border)]"
      >
        <div className="sticky top-0 bg-[var(--bg-card)] flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-bold text-[var(--text-primary)] flex-1">Opinion</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[var(--bg-secondary)] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={opinion.authorPhoto}
              alt={opinion.authorName}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <p className="font-semibold text-[var(--text-primary)]">{opinion.authorName}</p>
              <p className="text-xs text-[var(--text-secondary)]"><RelativeTime date={opinion.date} /></p>
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-black mb-4 text-[var(--text-primary)]">{opinion.title}</h1>
          <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
            {opinion.content || "No content provided."}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function OpinionSidebar({
  initialOpinions,
  onSelectOpinion,
}: {
  initialOpinions: OpinionItem[];
  onSelectOpinion: (opinion: OpinionItem) => void;
}) {
  const [opinions, setOpinions] = useState<OpinionItem[]>(initialOpinions);

  useEffect(() => {
    setOpinions(initialOpinions);
  }, [initialOpinions]);

  return (
    <aside className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-5 h-fit">
      <h3 className="font-black text-xl text-[var(--text-primary)] mb-4 flex items-center gap-2">
        <div className="w-1 h-6 rounded-full bg-amber-500" />
        Opinion
      </h3>

      <div className="space-y-4 mb-5">
        {opinions.slice(0, 4).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectOpinion(item)}
            className="w-full text-left flex gap-3 pb-3 border-b border-[var(--border)] last:border-b-0 last:pb-0 hover:opacity-80 transition-opacity"
          >
            <img
              src={item.authorPhoto}
              alt={item.authorName}
              className="w-12 h-12 rounded-full object-cover flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] line-clamp-2">{item.title}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {item.authorName} | <RelativeTime date={item.date} />
              </p>
            </div>
          </button>
        ))}
        {opinions.length === 0 && (
          <p className="text-xs text-[var(--text-secondary)]">No approved opinions yet.</p>
        )}
      </div>
    </aside>
  );
}

export default function NewsGrid({ title, articles, viewAllPage, tagColor, opinions = [], showOpinionPanel = false }: NewsGridProps) {
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [selectedOpinion, setSelectedOpinion] = useState<OpinionItem | null>(null);

  if (!articles || articles.length === 0) return null;

  return (
    <section className="py-10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`w-1 h-8 rounded-full ${tagColor || "bg-amber-500"}`} />
          <h2 className="text-2xl font-black text-[var(--text-primary)]">{title}</h2>
        </div>
        {viewAllPage && (
          <Link
            href={createPageUrl(viewAllPage)}
            className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:text-amber-500 transition-colors"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
      <div className={showOpinionPanel ? "grid grid-cols-1 lg:grid-cols-3 gap-6 items-start" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"}>
        <div className={showOpinionPanel ? "lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:col-span-3"}>
          {articles.slice(0, showOpinionPanel ? 2 : 6).map((article, i) => (
            <NewsCard
              key={i}
              article={article}
              index={i}
              onClick={() => setSelectedArticle(article)}
            />
          ))}
        </div>
        {showOpinionPanel && <OpinionSidebar initialOpinions={opinions} onSelectOpinion={setSelectedOpinion} />}
      </div>
      {selectedArticle && (
        <ArticleModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}
      {selectedOpinion && (
        <OpinionModal opinion={selectedOpinion} onClose={() => setSelectedOpinion(null)} />
      )}
    </section>
  );
}
