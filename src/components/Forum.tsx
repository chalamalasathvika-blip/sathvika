import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { ForumPost } from "../types";
import { MessageSquare, ThumbsUp, Send, HelpCircle, PlusCircle, User, Award } from "lucide-react";

export default function Forum() {
  const { forumPosts, createForumPost, likePost, commentOnPost, currentUser } = useApp();

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // Create states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<ForumPost["category"]>("General");

  // Comment states
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const categories = ["All", "Interview Tips", "Q&A", "Experience Sharing", "General"];

  const filteredPosts = activeCategory === "All"
    ? forumPosts
    : forumPosts.filter(p => p.category === activeCategory);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    try {
      await createForumPost(title, content, category);
      setTitle("");
      setContent("");
      setShowCreateForm(false);
      alert("Post published successfully! Points awarded!");
    } catch (err: any) {
      alert(err.message || "Failed to submit post");
    }
  };

  const handleCommentSubmit = async (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;
    await commentOnPost(postId, text.trim());
    setCommentInputs(prev => ({ ...prev, [postId]: "" }));
  };

  const getAuthorRoleColor = (role: string) => {
    switch(role) {
      case "admin": return "text-red-600 bg-red-50";
      case "employer": return "text-emerald-600 bg-emerald-50";
      default: return "text-indigo-600 bg-indigo-50";
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-xs">
      
      {/* Header banner */}
      <div className="bg-white border p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            Student Community Discussion Board
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Share interview tips, learn company recruitment loops, and discuss local listings.</p>
        </div>

        {currentUser && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            New Post
          </button>
        )}
      </div>

      {/* CREATE NEW THREAD FORM */}
      {showCreateForm && (
        <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-4 animate-fade-in">
          <h3 className="text-sm font-bold text-slate-800">Start a Community Thread</h3>

          <form onSubmit={handleCreatePost} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Thread Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. My Google SWE interview loops..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-600 font-medium mb-1">Select Thread Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full p-2 border rounded-lg bg-white"
                >
                  <option value="Interview Tips">Interview Tips</option>
                  <option value="Q&A">Q&A</option>
                  <option value="Experience Sharing">Experience Sharing</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">Thread Content (Markdown and paragraphs supported)</label>
              <textarea
                required
                rows={6}
                placeholder="Detail your queries or explain your professional journey..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none bg-slate-50/20"
              ></textarea>
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 border rounded-lg hover:bg-slate-50 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Publish Thread
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Pills navigation */}
      <div className="flex flex-wrap gap-1.5 border-b pb-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-full font-bold transition-all border cursor-pointer ${
              activeCategory === cat 
                ? "bg-indigo-50 border-indigo-200 text-indigo-700" 
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-500"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* THREADS LISTINGS */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-12 bg-white border rounded-2xl p-6 text-slate-400">
            <HelpCircle className="w-8 h-8 mx-auto text-slate-300 mb-2 animate-bounce" />
            No active threads found under category '{activeCategory}'. Be the first to post!
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div key={post.id} className="bg-white border rounded-2xl p-5 sm:p-6 shadow-xs space-y-4 animate-fade-in">
              {/* Author & Header */}
              <div className="flex justify-between items-start flex-wrap gap-2 border-b border-slate-50 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                      {post.authorName}
                      <span className={`text-[8px] font-bold uppercase px-1.5 py-0.2 border rounded-full ${getAuthorRoleColor(post.authorRole)}`}>
                        {post.authorRole}
                      </span>
                    </h4>
                    <span className="text-[9px] text-slate-400">{post.date}</span>
                  </div>
                </div>

                <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 font-bold rounded-full text-[9px]">
                  {post.category}
                </span>
              </div>

              {/* Title & Body */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-800 leading-snug">{post.title}</h3>
                <p className="text-slate-600 leading-relaxed font-sans whitespace-pre-wrap">{post.content}</p>
              </div>

              {/* Likes & Comments Footer summary */}
              <div className="flex gap-4 items-center border-t border-slate-50 pt-3">
                <button
                  onClick={() => likePost(post.id)}
                  className={`flex items-center gap-1 font-bold ${
                    currentUser && post.likes.includes(currentUser.id) ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>{post.likes.length} Likes</span>
                </button>
                <span className="text-slate-400 font-semibold flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  {post.comments?.length || 0} Comments
                </span>
              </div>

              {/* Comments expander panel */}
              {post.comments && post.comments.length > 0 && (
                <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl space-y-3">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="border-b border-slate-100 pb-2 last:border-b-0 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-700">{comment.authorName}</span>
                        <span className={`text-[7px] font-bold uppercase px-1 py-0.1 rounded border ${getAuthorRoleColor(comment.authorRole)}`}>
                          {comment.authorRole}
                        </span>
                        <span className="text-[8px] text-slate-400">• {comment.date}</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed font-sans pl-1">{comment.content}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Post comment input box */}
              {currentUser && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add helpful advice or answer queries..."
                    value={commentInputs[post.id] || ""}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCommentSubmit(post.id);
                    }}
                    className="flex-1 px-3 py-1.5 border rounded-lg focus:outline-none"
                  />
                  <button
                    onClick={() => handleCommentSubmit(post.id)}
                    className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}

            </div>
          ))
        )}
      </div>

    </div>
  );
}
