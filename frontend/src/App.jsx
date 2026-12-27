import React, { useCallback, useEffect, useState } from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate
} from "react-router-dom";

import {
  Heart,
  MessageCircle,
  ImagePlus,
  Send,
  LogOut,
  Home as HomeIcon,
  Users,
  Sparkles,
  Plus,
  LoaderCircle,
  ArrowRight,
  ShieldCheck,
  Compass,
  UserRound,
  X
} from "lucide-react";

import api, { getErrorMessage } from "./api";

const initials = (name) =>
  (name || "U")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const timeAgo = (date) => {
  if (!date) return "Recently";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  );

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric"
  });
};

function Avatar({ name, image, size = "md" }) {
  return image ? (
    <img
      className={`avatar avatar-${size}`}
      src={image}
      alt={`${name || "User"} avatar`}
    />
  ) : (
    <div className={`avatar avatar-${size} avatar-fallback`}>
      {initials(name)}
    </div>
  );
}

function App() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("connectly_token");

    if (!token) {
      setAuthLoading(false);
      return;
    }

    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("connectly_token");
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const handleAuth = (data) => {
    localStorage.setItem("connectly_token", data.token);
    setUser(data.user);
    navigate("/");
  };

  const logout = () => {
    localStorage.removeItem("connectly_token");
    setUser(null);
    navigate("/login");
  };

  if (authLoading) {
    return (
      <div className="screen-loader">
        <LoaderCircle className="spin" size={30} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      {user && <Header user={user} onLogout={logout} />}

      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" />
            ) : (
              <AuthPage mode="login" onAuth={handleAuth} />
            )
          }
        />

        <Route
          path="/signup"
          element={
            user ? (
              <Navigate to="/" />
            ) : (
              <AuthPage mode="signup" onAuth={handleAuth} />
            )
          }
        />

        <Route
          path="/"
          element={user ? <Feed user={user} /> : <Navigate to="/login" />}
        />

        <Route
          path="/explore"
          element={user ? <Explore user={user} /> : <Navigate to="/login" />}
        />

        <Route
          path="/community"
          element={user ? <Community user={user} /> : <Navigate to="/login" />}
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

function Header({ user, onLogout }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Sparkles size={19} />
          </span>
          <span>
            connectly<span className="brand-dot">.</span>
          </span>
        </Link>

        <nav className="desktop-nav">
          <Link to="/" className="nav-link">
            <HomeIcon size={17} /> Feed
          </Link>

          <Link to="/explore" className="nav-link">
            <Compass size={17} /> Explore
          </Link>

          <Link to="/community" className="nav-link">
            <Users size={17} /> Community
          </Link>
        </nav>

        <div className="top-user">
          <div className="top-user-info">
            <span className="top-user-name">{user.name}</span>
            <span className="top-user-label">Member</span>
          </div>

          <Avatar name={user.name} image={user.avatar} />

          <button
            className="icon-button logout-button"
            title="Log out"
            onClick={onLogout}
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}

function AuthPage({ mode, onAuth }) {
  const isSignup = mode === "signup";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const update = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      onAuth(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <div className="visual-glow glow-one" />
        <div className="visual-glow glow-two" />

        <div className="visual-content">
          <Link to="/login" className="brand brand-light">
            <span className="brand-mark">
              <Sparkles size={19} />
            </span>
            <span>
              connectly<span className="brand-dot">.</span>
            </span>
          </Link>

          <div className="visual-copy">
            <span className="eyebrow light-eyebrow">
              <span className="eyebrow-dot" />
              YOUR PEOPLE. YOUR SPACE.
            </span>

            <h1>
              Good things<br />
              happen when<br />
              <em>we connect.</em>
            </h1>

            <p>
              A little space to share what matters, discover fresh
              perspectives, and stay close to your community.
            </p>
          </div>

          <div className="visual-bottom">
            <div className="mini-avatars">
              <span>AK</span>
              <span>RS</span>
              <span>MJ</span>
              <span>+</span>
            </div>
            <span>Made for meaningful moments.</span>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand">
            <span className="brand-mark">
              <Sparkles size={18} />
            </span>
            <b>
              connectly<span className="brand-dot">.</span>
            </b>
          </div>

          <span className="eyebrow">
            WELCOME {isSignup ? "ABOARD" : "BACK"}
          </span>

          <h2>
            {isSignup ? "Create your account" : "Sign in to Connectly"}
          </h2>

          <p className="auth-subtitle">
            {isSignup
              ? "Start sharing moments with your community."
              : "Your community is just a moment away."}
          </p>

          <form onSubmit={submit} className="auth-form">
            {isSignup && (
              <label className="field-label">
                Full name
                <div className="input-wrap">
                  <UserRound size={17} />
                  <input
                    name="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={update}
                    minLength="2"
                    maxLength="40"
                    required
                  />
                </div>
              </label>
            )}

            <label className="field-label">
              Email address
              <div className="input-wrap">
                <span className="input-symbol">@</span>
                <input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={update}
                  required
                />
              </div>
            </label>

            <label className="field-label">
              Password
              <div className="input-wrap">
                <ShieldCheck size={17} />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={update}
                  minLength="8"
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            {error && <div className="alert error-alert">{error}</div>}

            <button
              className="primary-button auth-submit"
              disabled={busy}
            >
              {busy && <LoaderCircle className="spin" size={18} />}
              {isSignup ? "Create account" : "Sign in"}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="auth-switch">
            {isSignup
              ? "Already part of the community?"
              : "Don't have an account yet?"}
            {" "}
            <Link to={isSignup ? "/login" : "/signup"}>
              {isSignup ? "Sign in" : "Create account"}
            </Link>
          </p>

          <div className="auth-foot">
            <ShieldCheck size={14} />
            Your information is protected and secure.
          </div>
        </div>
      </section>
    </main>
  );
}

function Feed({ user }) {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    hasMore: false,
    total: 0
  });

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [feedError, setFeedError] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);

  const loadPosts = useCallback(async (page = 1, append = false) => {
    if (page === 1) setLoading(true);
    else setLoadingMore(true);

    setFeedError("");

    try {
      const { data } = await api.get(`/posts?page=${page}&limit=10`);

      setPosts((prev) =>
        append ? [...prev, ...data.posts] : data.posts
      );

      setPagination(data.pagination || {
        page,
        hasMore: false,
        total: data.posts?.length || 0
      });
    } catch (err) {
      setFeedError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadPosts(1);
  }, [loadPosts]);

  const addPost = (post) => {
    setPosts((prev) => [post, ...prev]);
    setPagination((prev) => ({
      ...prev,
      total: (prev.total || 0) + 1
    }));
    setComposerOpen(false);
  };

  const updatePost = (updated) => {
    setPosts((prev) =>
      prev.map((post) =>
        post._id === updated._id ? updated : post
      )
    );
  };

  return (
    <main className="feed-layout">
      <aside className="left-sidebar">
        <div className="side-profile card">
          <div className="profile-cover" />

          <Avatar name={user.name} image={user.avatar} size="xl" />

          <h3>{user.name}</h3>
          <p>{user.email}</p>

          <div className="profile-stats">
            <div>
              <b>{pagination.total || 0}</b>
              <span>Posts</span>
            </div>
            <div>
              <b>Community</b>
              <span>Your space</span>
            </div>
          </div>

          <div className="profile-note">
            <Sparkles size={15} />
            Your voice belongs here.
          </div>
        </div>

        <div className="sidebar-tip card">
          <span className="tip-icon">
            <Sparkles size={17} />
          </span>
          <h4>Make it meaningful</h4>
          <p>
            Share a thought, celebrate a win, or ask your community
            a question.
          </p>
        </div>
      </aside>

      <section className="feed-main">
        <div className="feed-heading">
          <div>
            <span className="eyebrow">THE COMMUNITY</span>
            <h1>
              Your feed<span className="brand-dot">.</span>
            </h1>
            <p>Fresh thoughts from people around you.</p>
          </div>

          <div className="feed-count">
            <span className="count-dot" />
            LIVE FEED
          </div>
        </div>

        <div className="composer-trigger card">
          <Avatar name={user.name} image={user.avatar} />

          <button
            className="composer-placeholder"
            onClick={() => setComposerOpen(true)}
          >
            What's on your mind, {user.name.split(" ")[0]}?
          </button>

          <button
            className="composer-add"
            onClick={() => setComposerOpen(true)}
          >
            <Plus size={19} />
          </button>
        </div>

        <div className="composer-actions">
          <button onClick={() => setComposerOpen(true)}>
            <ImagePlus size={17} /> Photo
          </button>
          <button onClick={() => setComposerOpen(true)}>
            <MessageCircle size={17} /> Share a thought
          </button>
        </div>

        {feedError && (
          <div className="alert error-alert">
            {feedError}
            <button onClick={() => loadPosts(1)}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="loading-card card">
            <LoaderCircle className="spin" size={25} />
            <span>Gathering the latest posts...</span>
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">
              <Sparkles size={25} />
            </div>
            <h3>Your feed starts here</h3>
            <p>Be the first to share something with the community.</p>
            <button
              className="primary-button"
              onClick={() => setComposerOpen(true)}
            >
              <Plus size={17} /> Create your first post
            </button>
          </div>
        ) : (
          <div className="posts-list">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                currentUser={user}
                onUpdate={updatePost}
              />
            ))}
          </div>
        )}

        {!loading && pagination.hasMore && (
          <button
            className="load-more"
            disabled={loadingMore}
            onClick={() => loadPosts(pagination.page + 1, true)}
          >
            {loadingMore ? (
              <LoaderCircle className="spin" size={17} />
            ) : (
              "Load more posts"
            )}
          </button>
        )}

        <div className="feed-footer">
          A community built on good conversations <span>✳</span>
        </div>
      </section>

      <aside className="right-sidebar">
        <div className="welcome-card">
          <span className="welcome-spark">
            <Sparkles size={20} />
          </span>
          <span className="eyebrow light-eyebrow">
            A LITTLE REMINDER
          </span>
          <h3>Every post can start a conversation.</h3>
          <p>Be curious. Be kind. Be yourself.</p>
          <div className="welcome-line" />
        </div>

        <div className="guidelines card">
          <h4>Community guidelines</h4>
          <div>
            <span>01</span>
            <p>Be respectful and kind.</p>
          </div>
          <div>
            <span>02</span>
            <p>Share things that inspire.</p>
          </div>
          <div>
            <span>03</span>
            <p>Make room for every voice.</p>
          </div>
        </div>
      </aside>

      {composerOpen && (
        <CreatePostModal
          onClose={() => setComposerOpen(false)}
          onCreated={addPost}
        />
      )}
    </main>
  );
}

function Explore({ user }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/posts?page=1&limit=20")
      .then(({ data }) => setPosts(data.posts || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const updatePost = (updated) => {
    setPosts((prev) =>
      prev.map((post) =>
        post._id === updated._id ? updated : post
      )
    );
  };

  return (
    <main className="feed-layout single-column-page">
      <section className="feed-main">
        <div className="feed-heading">
          <div>
            <span className="eyebrow">DISCOVER SOMETHING NEW</span>
            <h1>
              Explore<span className="brand-dot">.</span>
            </h1>
            <p>Discover thoughts and posts shared by your community.</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-card card">
            <LoaderCircle className="spin" size={25} />
            <span>Discovering posts...</span>
          </div>
        ) : error ? (
          <div className="alert error-alert">{error}</div>
        ) : posts.length === 0 ? (
          <div className="empty-state card">
            <h3>Nothing to explore yet</h3>
            <p>Be the first to share something with the community!</p>
            <Link to="/" className="primary-button">Go to Feed</Link>
          </div>
        ) : (
          <div className="posts-list">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                currentUser={user}
                onUpdate={updatePost}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function Community({ user }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/posts?page=1&limit=50")
      .then(({ data }) => setPosts(data.posts || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const members = [
    {
      id: user._id || user.id,
      name: user.name,
      avatar: user.avatar
    },
    ...posts.map((post) => ({
      id: post.user?._id || post.user,
      name: post.username || post.user?.name,
      avatar: post.userAvatar || post.user?.avatar
    }))
  ];

  const uniqueMembers = Array.from(
    new Map(
      members
        .filter((member) => member.name)
        .map((member) => [
          String(member.id || member.name),
          member
        ])
    ).values()
  );

  return (
    <main className="feed-layout single-column-page">
      <section className="feed-main">
        <div className="feed-heading">
          <div>
            <span className="eyebrow">MEET YOUR PEOPLE</span>
            <h1>
              Community<span className="brand-dot">.</span>
            </h1>
            <p>Discover members sharing their moments and ideas.</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-card card">
            <LoaderCircle className="spin" size={25} />
            <span>Finding community members...</span>
          </div>
        ) : error ? (
          <div className="alert error-alert">{error}</div>
        ) : (
          <div className="posts-list">
            {uniqueMembers.map((member) => (
              <div
                className="card"
                key={member.id || member.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  padding: "18px",
                  marginBottom: "12px"
                }}
              >
                <Avatar
                  name={member.name}
                  image={member.avatar}
                  size="lg"
                />
                <div>
                  <h3>{member.name}</h3>
                  <p>Connectly member</p>
                </div>
                <Users size={18} />
              </div>
            ))}
            </div>
        )}
      </section>
    </main>
  );
}

function PostCard({ post, currentUser, onUpdate }) {
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const likes = post.likes || [];
  const comments = post.comments || [];

  const currentUserId = currentUser._id || currentUser.id;

  const isLiked = likes.some((like) => {
    const likeUserId = like.user?._id || like.user;
    return String(likeUserId) === String(currentUserId);
  });

  async function toggleLike() {
  if (busy) return;

  setBusy(true);
  setError("");

  try {
    const { data } = await api.post(`/posts/${post._id}/like`);

    onUpdate({
      ...post,
      likes: data.likes || [],
    });
  } catch (err) {
    setError(getErrorMessage(err));
  } finally {
    setBusy(false);
  }
}

  async function addComment(e) {
  e.preventDefault();

  if (!comment.trim() || busy) return;

  setBusy(true);
  setError("");

  try {
    const { data } = await api.post(
      `/posts/${post._id}/comments`,
      { text: comment.trim() }
    );

    onUpdate({
      ...post,
      comments: [...comments, data.comment],
    });

    setComment("");
  } catch (err) {
    setError(getErrorMessage(err));
  } finally {
    setBusy(false);
  }
}
  return (
   <article className="post-card card">
      <div className="post-header">
        <Avatar
          name={post.username || post.user?.name || "Member"}
          image={post.userAvatar || post.user?.avatar}
        />

        <div className="post-author">
          <h4>{post.username || post.user?.name || "Member"}</h4>
          <span>{timeAgo(post.createdAt)}</span>
        </div>
      </div>

      <div className="post-content">
  {(post.text || post.content) && (
    <p>{post.text || post.content}</p>
  )}

  {(post.imageUrl || post.image) && (
    <img
      className="post-image"
      src={post.imageUrl || post.image}
      alt="Post"
    />
  )}
</div>

      <div className="post-stats">
        <span>{likes.length} likes</span>
        <span>{comments.length} comments</span>
      </div>

      <div className="post-actions">
        <button
        className={isLiked ? "post-action liked" : "post-action"}
          onClick={toggleLike}
          disabled={busy}
        >
          <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
          Like
        </button>

        <button
          className="post-action"
          onClick={() =>
            document.getElementById(`comment-${post._id}`)?.focus()
          }
        >
          <MessageCircle size={18} /> Comment
        </button>
      </div>

      {comments.map((item, index) => (
        <div className="comment-item" key={item._id || index}>
          <Avatar
            name={item.username || item.user?.name || "Member"}
            size="sm"
          />
          <div>
            <b>{item.username || item.user?.name || "Member"}</b>
            <p>{item.text}</p>
          </div>
        </div>
      ))}

      <form className="comment-form" onSubmit={addComment}>
        <input
          id={`comment-${post._id}`}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write a comment..."
        />

        <button type="submit" disabled={busy || !comment.trim()}>
          <Send size={17} />
        </button>
      </form>

      {error && <div className="alert error-alert">{error}</div>}
    </article>
  );
}
function CreatePostModal({ onClose, onCreated }) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  function selectImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
      }

    setError("");
    setImage(file);
  }

  async function submit(e) {
    e.preventDefault();

    if (!content.trim() && !image) {
      setError("Please write something or choose an image.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("text", content);

      if (image) {
        formData.append("image", image);
      }

      const { data } = await api.post("/posts", formData);
      onCreated(data.post || data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="create-post-modal card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Create a post</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={submit}>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            rows="5"
          />

          {preview && (
            <div className="image-preview">
              <img src={preview} alt="Selected preview" />
              <button
                type="button"
                className="icon-button"
                onClick={() => setImage(null)}
              >
                <X size={18} />
              </button>
            </div>
          )}

          <label
          className="image-upload-button">
            <ImagePlus size={18} />
            Add a photo
            <input
              type="file"
              accept="image/*"
              onChange={selectImage}
              hidden
            />
          </label>

          {error && <div className="alert error-alert">{error}</div>}

          <button
            type="submit"
            className="primary-button"
            disabled={busy}
          >
            {busy && <LoaderCircle className="spin" size={18} />}
            Share post
            <Send size={17} />
          </button>
        </form>
      </section>
    </div>
  );
}

export default App;