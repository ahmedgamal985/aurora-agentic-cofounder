import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import { DEMO_POSTS, getCommentsForPost, type CommunityPost, type CommunityComment } from '../data/communityDemo'
import layoutStyles from './CommandCenter.module.css'
import styles from './WomenFoundersCommunity.module.css'

const STORAGE_POSTS = 'aurora-community-posts'
const STORAGE_COMMENTS = 'aurora-community-comments'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

function loadUserPosts(): CommunityPost[] {
  try {
    const s = localStorage.getItem(STORAGE_POSTS)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return []
}

function loadUserComments(): CommunityComment[] {
  try {
    const s = localStorage.getItem(STORAGE_COMMENTS)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return []
}

function saveUserPosts(posts: CommunityPost[]) {
  try {
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts))
  } catch (_) {}
}

function saveUserComments(comments: CommunityComment[]) {
  try {
    localStorage.setItem(STORAGE_COMMENTS, JSON.stringify(comments))
  } catch (_) {}
}

function allPosts(userPosts: CommunityPost[]): CommunityPost[] {
  return [...userPosts, ...DEMO_POSTS]
}

function commentsForPost(postId: string, userComments: CommunityComment[]): CommunityComment[] {
  const demo = getCommentsForPost(postId)
  const user = userComments.filter((c) => c.postId === postId)
  return [...user, ...demo]
}

function getTotalCommentCount(postId: string, userComments: CommunityComment[]): number {
  return getCommentsForPost(postId).length + userComments.filter((c) => c.postId === postId).length
}

export function WomenFoundersCommunity() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userPosts, setUserPosts] = useState<CommunityPost[]>(loadUserPosts)
  const [userComments, setUserComments] = useState<CommunityComment[]>(loadUserComments)
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [createTitle, setCreateTitle] = useState('')
  const [createBody, setCreateBody] = useState('')
  const [replyBody, setReplyBody] = useState('')
  const [qaInput, setQaInput] = useState('')
  const [loadingAsk, setLoadingAsk] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    saveUserPosts(userPosts)
  }, [userPosts])

  useEffect(() => {
    saveUserComments(userComments)
  }, [userComments])

  const posts = allPosts(userPosts)
  const selectedPost = selectedPostId ? posts.find((p) => p.id === selectedPostId) : null
  const selectedComments = selectedPostId ? commentsForPost(selectedPostId, userComments) : []

  const handleCreatePost = useCallback(() => {
    if (!createTitle.trim()) return
    const id = 'u-' + Date.now()
    const initials = (startup.userName || 'You').split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || 'U'
    const newPost: CommunityPost = {
      id,
      title: createTitle.trim(),
      body: createBody.trim(),
      author: startup.userName || 'You',
      authorInitials: initials,
      date: new Date().toISOString().slice(0, 10),
      upvotes: 0,
      commentCount: 0,
      flair: 'Discussion',
    }
    setUserPosts((prev) => [newPost, ...prev])
    setCreateTitle('')
    setCreateBody('')
    setShowCreate(false)
    setSelectedPostId(id)
  }, [createTitle, createBody, startup.userName])

  const handleAddReply = useCallback(() => {
    if (!selectedPostId || !replyBody.trim()) return
    const initials = (startup.userName || 'You').split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || 'U'
    const newComment: CommunityComment = {
      id: 'uc-' + Date.now(),
      postId: selectedPostId,
      author: startup.userName || 'You',
      authorInitials: initials,
      body: replyBody.trim(),
      date: new Date().toISOString().slice(0, 10),
      upvotes: 0,
    }
    setUserComments((prev) => [...prev, newComment])
    setReplyBody('')
  }, [selectedPostId, replyBody, startup.userName])

  const handleAskAI = useCallback(async () => {
    if (!qaInput.trim()) return
    setError(null)
    setLoadingAsk(true)
    try {
      const sections = await generateFoundationTool('women-qa', startup.toPayload(), qaInput.trim())
      const answer = sections.find((s) => s.id === 'answer')?.content || ''
      const postId = 'u-' + Date.now()
      const initials = (startup.userName || 'You').split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || 'U'
      const newPost: CommunityPost = {
        id: postId,
        title: qaInput.trim().slice(0, 100) + (qaInput.length > 100 ? '…' : ''),
        body: qaInput.trim(),
        author: startup.userName || 'You',
        authorInitials: initials,
        date: new Date().toISOString().slice(0, 10),
        upvotes: 0,
        commentCount: 1,
        flair: 'Question',
      }
      const aiComment: CommunityComment = {
        id: 'ai-' + Date.now(),
        postId,
        author: 'Aurora AI',
        authorInitials: 'AI',
        body: answer,
        date: new Date().toISOString().slice(0, 10),
        upvotes: 0,
      }
      setUserPosts((prev) => [newPost, ...prev])
      setUserComments((prev) => [aiComment, ...prev])
      setQaInput('')
      setSelectedPostId(postId)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to get answer')
    } finally {
      setLoadingAsk(false)
    }
  }, [qaInput, startup])

  const sidebarNav = (
    <>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>OVERVIEW</div>
        <Link to="/demo" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
          <span className={layoutStyles.navItemIcon}>00</span>
          <span>Command Center</span>
          <span className={layoutStyles.navItemAr}>مركز القيادة</span>
        </Link>
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>BUILD</div>
        {SIDEBAR_SECTIONS.slice(0, 4).map((s) => (
          <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
            <span className={layoutStyles.navItemNum}>{s.id}</span>
            <span>{s.title}</span>
            <span className={layoutStyles.navItemAr}>{s.titleAr}</span>
          </Link>
        ))}
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>MANAGE</div>
        <Link to="/demo/financials" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
          <span className={layoutStyles.navItemNum}>05</span>
          <span>Financials</span>
          <span className={layoutStyles.navItemAr}>الأرقام</span>
        </Link>
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>WOMEN FOUNDERS</div>
        <Link to="/demo/women-founders" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Hub</Link>
        <Link to="/demo/women-founders/community" className={layoutStyles.navItemActive} onClick={() => setSidebarOpen(false)}>Community</Link>
        <Link to="/demo/women-founders/mentor-matching" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Mentor Matching</Link>
        <Link to="/demo/women-founders/funding" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Funding</Link>
      </div>
    </>
  )

  return (
    <div className={layoutStyles.layout}>
      <button type="button" className={layoutStyles.menuToggle} onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? 'Close menu' : 'Open menu'} aria-expanded={sidebarOpen}>
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
      </button>
      <div className={layoutStyles.sidebarBackdrop} data-open={sidebarOpen} onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      <aside className={layoutStyles.sidebar} data-open={sidebarOpen}>
        <SidebarProjectHeader layoutStyles={layoutStyles} />
        <SidebarSearch layoutStyles={layoutStyles} onSelect={() => setSidebarOpen(false)} />
        <nav className={layoutStyles.nav}>{sidebarNav}</nav>
        <SidebarUserBlock layoutStyles={layoutStyles} />
      </aside>
      <main className={layoutStyles.main}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo" className={styles.breadcrumbLink}>Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <Link to="/demo/women-founders" className={styles.breadcrumbLink}>Women Founders</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Community</span>
        </nav>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Women Founder Community</h1>
          <p className={styles.pageTitleAr}>مجتمع رائدات الأعمال — بوستات وأجوبة وخبرات</p>
          <p className={styles.pageDesc}>Like a Reddit for women entrepreneurs. Read posts, ask questions (AI answers), share experiences. Demo posts + your content saved locally.</p>
        </header>

        {error && <AiErrorBar message={error} />}

        {!selectedPost ? (
          <>
            <div className={styles.actions}>
              <button type="button" className={styles.primaryBtn} onClick={() => setShowCreate(true)}>Create post</button>
              <div className={styles.askRow}>
                <input type="text" className={styles.askInput} value={qaInput} onChange={(e) => setQaInput(e.target.value)} placeholder="Ask a question — AI will answer and add as a post" />
                <button type="button" className={styles.askBtn} onClick={handleAskAI} disabled={loadingAsk || !qaInput.trim()}>
                  {loadingAsk ? 'Asking…' : 'Ask AI'}
                </button>
              </div>
            </div>

            {showCreate && (
              <section className={styles.createCard}>
                <h3 className={styles.createTitle}>New post</h3>
                <input type="text" className={styles.input} value={createTitle} onChange={(e) => setCreateTitle(e.target.value)} placeholder="Title" />
                <textarea className={styles.textarea} value={createBody} onChange={(e) => setCreateBody(e.target.value)} placeholder="What do you want to share?" rows={4} />
                <div className={styles.createActions}>
                  <button type="button" className={styles.btn} onClick={handleCreatePost} disabled={!createTitle.trim()}>Post</button>
                  <button type="button" className={styles.cancelBtn} onClick={() => { setShowCreate(false); setCreateTitle(''); setCreateBody('') }}>Cancel</button>
                </div>
              </section>
            )}

            <div className={styles.feed}>
              {posts.map((post) => (
                <article key={post.id} className={styles.postCard} onClick={() => setSelectedPostId(post.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setSelectedPostId(post.id)}>
                  <div className={styles.postMeta}>
                    <span className={styles.avatar} aria-hidden>{post.authorInitials}</span>
                    <span className={styles.author}>{post.author}</span>
                    <span className={styles.date}>{post.date}</span>
                    {post.flair && <span className={styles.flair}>{post.flair}</span>}
                  </div>
                  <h2 className={styles.postTitle}>{post.title}</h2>
                  <p className={styles.postExcerpt}>{post.body.slice(0, 150)}{post.body.length > 150 ? '…' : ''}</p>
                  <div className={styles.postFooter}>
                    <span className={styles.upvotes}>↑ {post.upvotes}</span>
                    <span className={styles.commentsCount}>{getTotalCommentCount(post.id, userComments)} comments</span>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className={styles.postDetail}>
            <button type="button" className={styles.backBtn} onClick={() => setSelectedPostId(null)}>← Back to feed</button>
            {selectedPost && (
              <>
                <article className={styles.postFull}>
                  <div className={styles.postMeta}>
                    <span className={styles.avatar} aria-hidden>{selectedPost.authorInitials}</span>
                    <span className={styles.author}>{selectedPost.author}</span>
                    <span className={styles.date}>{selectedPost.date}</span>
                    {selectedPost.flair && <span className={styles.flair}>{selectedPost.flair}</span>}
                  </div>
                  <h2 className={styles.postTitle}>{selectedPost.title}</h2>
                  <div className={styles.postBody}>{selectedPost.body}</div>
                  <div className={styles.postFooter}>
                    <span className={styles.upvotes}>↑ {selectedPost.upvotes}</span>
                    <span className={styles.commentsCount}>{selectedComments.length} comment{selectedComments.length !== 1 ? 's' : ''}</span>
                  </div>
                </article>
                <div className={styles.commentsList}>
                  {selectedComments.map((c) => (
                    <div key={c.id} className={styles.comment}>
                      <div className={styles.commentMeta}>
                        <span className={styles.avatarSmall} aria-hidden>{c.authorInitials}</span>
                        <span className={styles.commentAuthor}>{c.author}</span>
                        <span className={styles.commentDate}>{c.date}</span>
                      </div>
                      <p className={styles.commentBody}>{c.body}</p>
                      <span className={styles.commentUpvotes}>↑ {c.upvotes}</span>
                    </div>
                  ))}
                </div>
                <section className={styles.replySection}>
                  <h3 className={styles.replyTitle}>Add a reply</h3>
                  <textarea className={styles.textarea} value={replyBody} onChange={(e) => setReplyBody(e.target.value)} placeholder="Write your reply..." rows={3} />
                  <button type="button" className={styles.btn} onClick={handleAddReply} disabled={!replyBody.trim()}>Reply</button>
                </section>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
