import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, HeartHandshake, ShieldAlert, ArrowLeft, MessageSquare, Send, X } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, addDoc, onSnapshot, query, orderBy, getDocs, doc, updateDoc, increment } from 'firebase/firestore';

interface Post {
  id: string;
  userId: string;
  authorNick: string;
  authorAvatarId: number;
  hz: number;
  content: string;
  lightCount: number;
  hugCount: number;
  isAiReplied: boolean;
  createdAt: number;
  comments?: Comment[]; // Managed via subcollection loosely
}

interface Comment {
  id: string;
  userId: string;
  authorNick: string;
  authorAvatarId: number;
  content: string;
  isAi: boolean;
  createdAt: number;
}

interface CommunityTabProps {
  onBack: () => void;
  lang: string;
  myNickname: string;
  myAvatarId: number;
}

export function CommunityTab({ onBack, lang, myNickname, myAvatarId }: CommunityTabProps) {
  const [activeFrequency, setActiveFrequency] = useState<number>(0);
  const [posts, setPosts] = useState<Post[]>([]);
  const [writeMode, setWriteMode] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostFreq, setNewPostFreq] = useState<number>(20);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const p: Post[] = [];
      snapshot.forEach(doc => {
        p.push({ id: doc.id, ...doc.data() } as Post);
      });
      setPosts(p);
      if (selectedPost) {
        const u = p.find(post => post.id === selectedPost.id);
        if (u) setSelectedPost(u);
      }
    });
    return () => unsubscribe();
  }, [selectedPost?.id]);

  useEffect(() => {
    if (selectedPost) {
      const c = query(collection(db, 'posts', selectedPost.id, 'comments'), orderBy('createdAt', 'asc'));
      const unsubscribeC = onSnapshot(c, (snapshot) => {
         const cl: Comment[] = [];
         snapshot.forEach(d => {
            cl.push({ id: d.id, ...d.data() } as Comment);
         });
         setComments(cl);
      });
      return () => unsubscribeC();
    }
  }, [selectedPost]);

  const freqs = [
    { value: 0, label: '전체 성운' },
    { value: 20, label: '20Hz (일과 진로)' },
    { value: 50, label: '50Hz (사랑과 관계)' },
    { value: 80, label: '80Hz (공허와 새벽)' }
  ];

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;
    
    // Check bad words simply here
    const badWords = ['바보', '멍청이', '죽어'];
    if (badWords.some(bw => newPostContent.includes(bw))) {
       alert('비속어나 부적절한 단어가 포함되어 있습니다.');
       return;
    }

    try {
      await addDoc(collection(db, 'posts'), {
        userId: auth.currentUser?.uid || 'anonymous',
        authorNick: myNickname,
        authorAvatarId: myAvatarId,
        hz: newPostFreq,
        content: newPostContent,
        lightCount: 0,
        hugCount: 0,
        isAiReplied: false,
        createdAt: Date.now()
      });
      setWriteMode(false);
      setNewPostContent('');
    } catch (error) {
      console.error(error);
      alert('등록 중 오류가 발생했습니다.');
    }
  };

  const handleAddComment = async () => {
     if (!selectedPost || !replyContent.trim()) return;
     try {
       await addDoc(collection(db, 'posts', selectedPost.id, 'comments'), {
         userId: auth.currentUser?.uid || 'anonymous',
         authorNick: myNickname,
         authorAvatarId: myAvatarId,
         content: replyContent,
         isAi: false,
         createdAt: Date.now()
       });
       setReplyContent('');
     } catch (e) {
       console.error(e);
     }
  };

  const handleLight = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await updateDoc(doc(db, 'posts', postId), { lightCount: increment(1) });
    } catch(err) {}
  };

  const handleHug = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await updateDoc(doc(db, 'posts', postId), { hugCount: increment(1) });
    } catch(err) {}
  };

  const filteredPosts = activeFrequency === 0 ? posts : posts.filter(p => p.hz === activeFrequency);

  const getGradient = (avatarId: number) => {
    if (avatarId === 4) return 'from-indigo-400 to-purple-400'; // AI
    if (avatarId === 0) return 'from-blue-500 to-indigo-500';
    if (avatarId === 1) return 'from-rose-500 to-orange-500';
    return 'from-emerald-500 to-teal-500';
  };

  const PostCard: React.FC<{ post: Post, onClick?: () => void }> = ({ post, onClick }) => (
     <motion.div 
        layoutId={`post-${post.id}`}
        onClick={onClick}
        className="glass rounded-2xl p-5 border border-black/5 dark:border-white/5 bg-black/5 dark:bg-[#1A1A2E]/60 backdrop-blur-xl relative overflow-hidden group cursor-pointer hover:bg-black/10 dark:hover:bg-[#1A1A2E]/80 transition-colors"
      >
        <div className="flex items-center justify-between mb-4">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full relative overflow-hidden flex items-center justify-center">
                 <div className={`absolute inset-0 bg-gradient-to-tr ${getGradient(post.authorAvatarId)} blur-sm`} />
              </div>
              <div>
                 <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{post.authorNick}</p>
                 <p className="text-[10px] text-slate-500 dark:text-slate-400">{post.hz}Hz • 방금 전</p>
              </div>
           </div>
           
           <button onClick={(e) => { e.stopPropagation(); alert('신고가 접수되었습니다.'); }} className="text-slate-400 hover:text-rose-400 transition-colors">
              <ShieldAlert size={16} />
           </button>
        </div>
        
        <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-6">
           {post.content}
        </p>
        
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-3">
              <button onClick={(e) => handleLight(post.id, e)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 transition-colors text-xs font-medium">
                 <Sparkles size={14} /> 빛 불어넣기 {post.lightCount > 0 && <span className="ml-1 opacity-80">{post.lightCount}</span>}
              </button>
              <button onClick={(e) => handleHug(post.id, e)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors text-xs font-medium">
                 <HeartHandshake size={14} /> 안아주기 {post.hugCount > 0 && <span className="ml-1 opacity-80">{post.hugCount}</span>}
              </button>
           </div>
           <div className="flex items-center gap-1 text-slate-400 text-xs">
              <MessageSquare size={14} />
              <span>{post.comments?.length || 0}</span>
           </div>
        </div>
     </motion.div>
  );

  return (
    <div className="relative flex flex-col h-full w-full max-w-lg mx-auto bg-[#F4F5F9] dark:bg-[#0A0D14] overflow-hidden">
        
       {/* Ambient Nebula Background */}
       <div className="absolute inset-0 pointer-events-none opacity-30 dark:opacity-40">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/30 blur-[120px] rounded-full mix-blend-screen" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/30 blur-[120px] rounded-full mix-blend-screen" />
       </div>

       {/* Header */}
       <header className="relative z-10 flex items-center justify-between p-4 md:p-6 pb-2">
         <div className="flex items-center gap-3">
           <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              <ArrowLeft className="w-6 h-6 text-slate-800 dark:text-slate-200" />
           </button>
           <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-500">
             성운의 광장
           </h1>
         </div>
       </header>

       {/* Main Content Area */}
       <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-24 scroll-smooth custom-scrollbar">
          
          <AnimatePresence mode="wait">
          {!selectedPost && !writeMode ? (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6 mt-4">
                {/* Frequency Filters */}
                <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-2xl overflow-x-auto custom-scrollbar no-scrollbar scroll-snap-x">
                   {freqs.map(f => (
                      <button
                         key={f.value}
                         onClick={() => setActiveFrequency(f.value)}
                         className={`flex-none px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${activeFrequency === f.value ? 'bg-white dark:bg-[#1A1A2E] text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
                      >
                         {f.label}
                      </button>
                   ))}
                </div>

                {/* Posts List */}
                <div className="space-y-4">
                   {filteredPosts.map(post => (
                      <PostCard key={post.id} post={post} onClick={() => setSelectedPost(post)} />
                   ))}
                </div>
             </motion.div>
          ) : writeMode ? (
             <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 space-y-6">
                <div className="flex items-center justify-between">
                   <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">새로운 조각 띄우기</h2>
                   <button onClick={() => setWriteMode(false)} className="text-slate-500"><X size={20}/></button>
                </div>
                
                <div className="space-y-2">
                   <label className="text-xs font-semibold text-slate-500">주파수 선택</label>
                   <div className="flex flex-wrap gap-2">
                      {freqs.filter(f => f.value !== 0).map(f => (
                         <button
                            key={f.value}
                            onClick={() => setNewPostFreq(f.value)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium border ${newPostFreq === f.value ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-500/50 text-indigo-600 dark:text-indigo-400' : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500'}`}
                         >
                            {f.label}
                         </button>
                      ))}
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-xs font-semibold text-slate-500">당신의 이야기</label>
                   <textarea
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="누구라도 당신의 마음을 안아줄 거예요..."
                      className="w-full h-40 bg-white/50 dark:bg-[#1A1A2E]/50 border border-slate-200 dark:border-white/10 rounded-2xl p-4 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500/50 resize-none"
                   />
                </div>

                <button
                   onClick={handleCreatePost}
                   disabled={!newPostContent.trim()}
                   className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold transition-all"
                >
                   성운에 별 띄우기
                </button>
             </motion.div>
          ) : selectedPost ? (
             <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="mt-4 space-y-6">
                <button onClick={() => setSelectedPost(null)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-2">
                   <ArrowLeft size={16} /> 목록으로
                </button>
                
                <PostCard post={selectedPost} />

                {/* Comments Section */}
                <div className="space-y-4 pt-4">
                   <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <MessageSquare size={16} /> 따뜻한 메아리 {comments.length}
                   </h3>
                   
                   <div className="space-y-3">
                      {comments.map(comment => (
                         <div key={comment.id} className={`p-4 rounded-2xl ${comment.isAi ? 'bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20' : 'bg-white dark:bg-[#1A1A2E] border border-slate-100 dark:border-white/5'}`}>
                            <div className="flex items-center justify-between mb-2">
                               <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full relative overflow-hidden flex items-center justify-center">
                                     <div className={`absolute inset-0 bg-gradient-to-tr ${getGradient(comment.authorAvatarId)} blur-sm`} />
                                  </div>
                                  <span className={`font-semibold text-xs ${comment.isAi ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                     {comment.authorNick}
                                     {comment.isAi && <Sparkles size={12} className="inline ml-1" />}
                                  </span>
                               </div>
                               <button onClick={() => alert('신고 접수')} className="text-slate-300 hover:text-rose-400"><ShieldAlert size={12} /></button>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{comment.content}</p>
                         </div>
                      ))}
                   </div>
                </div>

                <div className="h-6" /> {/* Spacer */}
             </motion.div>
          ) : null}
          </AnimatePresence>
       </div>

       {/* Floating Action / Input Area */}
       {!writeMode && (
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#F4F5F9] via-[#F4F5F9]/80 to-transparent dark:from-[#0A0D14] dark:via-[#0A0D14]/80 z-20 flex justify-center pb-6">
             {!selectedPost ? (
                <button
                   onClick={() => setWriteMode(true)}
                   className="flex items-center gap-2 px-8 py-4 rounded-full bg-indigo-600 text-white font-bold shadow-[0_10px_30px_rgba(79,70,229,0.3)] hover:scale-105 transition-transform"
                >
                   <Sparkles size={18} /> 내 이야기 쓰기
                </button>
             ) : (
                <div className="w-full max-w-lg glass bg-white/80 dark:bg-[#1A1A2E]/80 border border-slate-200 dark:border-white/10 rounded-full flex items-center p-2 pr-3">
                   <input
                      type="text"
                      value={replyContent}
                      onChange={e => setReplyContent(e.target.value)}
                      placeholder="따뜻한 위로의 말을 남겨주세요..."
                      className="flex-1 bg-transparent px-4 py-2 text-slate-800 dark:text-slate-200 outline-none text-sm placeholder:text-slate-500"
                   />
                   <button 
                      onClick={handleAddComment}
                      disabled={!replyContent.trim()}
                      className="p-2 rounded-full bg-indigo-600 text-white disabled:opacity-50 transition-opacity"
                   >
                      <Send size={16} />
                   </button>
                </div>
             )}
          </div>
       )}
    </div>
  );
}
