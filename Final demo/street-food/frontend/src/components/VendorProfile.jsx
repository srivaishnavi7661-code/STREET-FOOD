import React, { useState, useEffect } from 'react';
import { STATUS_CFG, MENU_ITEMS } from '../data/constants';

// API URL - uses environment variable or defaults to relative path
const API_URL = import.meta.env.VITE_API_URL || '/api';

// ─── TIME AGO HELPER ───────────────────────────────────────────────────────
function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;

    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;

    const months = Math.floor(days / 30);
    if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;

    const years = Math.floor(days / 365);
    return `${years} year${years > 1 ? 's' : ''} ago`;
}

// ─── VENDOR PROFILE ───────────────────────────────────────────────────────
export default function VendorProfile({ vendor, setPage }) {
    const [liked, setLiked] = useState(false);
    const [activeTab, setActiveTab] = useState('menu');
    const [reviews, setReviews] = useState([]);
    const [reviewText, setReviewText] = useState('');
    const [postingReview, setPostingReview] = useState(false);
    const [loadingReviews, setLoadingReviews] = useState(false);

    // Fetch reviews when vendor changes or when reviews tab is active
    useEffect(() => {
        if (!vendor || activeTab !== 'reviews') return;

        const fetchReviews = async () => {
            setLoadingReviews(true);
            try {
                const response = await fetch(`${API_URL}/reviews/${vendor.id}`);
                if (response.ok) {
                    const data = await response.json();
                    setReviews(data);
                }
            } catch (error) {
                console.error('Error fetching reviews:', error);
            } finally {
                setLoadingReviews(false);
            }
        };

        fetchReviews();
    }, [vendor, activeTab]);

    // Handle posting a new review
    const handlePostReview = async () => {
        if (!reviewText.trim() || !vendor) return;

        const token = localStorage.getItem('token');
        if (!token) {
            alert('Please login to post a review');
            return;
        }

        setPostingReview(true);
        try {
            const response = await fetch(`${API_URL}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    vendorId: vendor.id,
                    content: reviewText.trim()
                })
            });

            if (response.ok) {
                const newReview = await response.json();
                // Optimistic update - add new review immediately
                setReviews([newReview, ...reviews]);
                setReviewText('');
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to post review');
            }
        } catch (error) {
            console.error('Error posting review:', error);
            alert('Failed to post review');
        } finally {
            setPostingReview(false);
        }
    };

    // Handle liking a review
    const handleLikeReview = async (reviewId) => {
        try {
            const response = await fetch(`${API_URL}/reviews/${reviewId}/like`, {
                method: 'POST'
            });

            if (response.ok) {
                const updatedReview = await response.json();
                setReviews(reviews.map(r =>
                    r._id === reviewId ? { ...r, likes: updatedReview.likes } : r
                ));
            }
        } catch (error) {
            console.error('Error liking review:', error);
        }
    };

    if (!vendor) {
        return (
            <div className="empty-state">
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>😕</div>
                <div style={{ fontSize: '16px', fontWeight: '500', marginBottom: '8px', color: 'var(--text-primary)' }}>No vendor selected</div>
                <button className="btn-p" style={{ marginTop: '16px' }} onClick={() => setPage('explore')}>Explore Vendors</button>
            </div>
        );
    }

    const menu = MENU_ITEMS[vendor.id] || [
        { name: vendor.tags[0] || 'Special', price: 'Rs.50', emoji: vendor.emoji, desc: "Chef's special" },
        { name: vendor.tags[1] || 'Combo', price: 'Rs.80', emoji: '🍱', desc: 'Best value combo' },
        { name: vendor.tags[2] || 'Drink', price: 'Rs.20', emoji: '🥤', desc: 'Refreshing beverage' },
    ];
    const photos = ['🔥', '📸', '✨', '🌟', '💫', '🎆'];
    const photoBg = ['#2D1F0E', '#1A2D1A', '#2D1A0E', '#1A1A2D', '#2D0E0E', '#1A1210'];
    const cfg = STATUS_CFG[vendor.status] || STATUS_CFG.Open;
    const ratPcts = [75, 15, 6, 3, 1];

    return (
        <div className="vp-page">
            <div className="vp-hero" style={{ background: vendor.bgColor + 'dd' }}>
                <span style={{ fontSize: '90px', zIndex: 1 }}>{vendor.emoji}</span>
                <div className="vp-overlay" />
                <div className="vp-foot">
                    <div>
                        <div className="vp-name">{vendor.name}</div>
                        <div className="vp-loc">📍 {vendor.location}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <span className={cfg.badge} style={{ fontSize: '13px', padding: '7px 14px' }}>
                            <span className={cfg.dot} /> {vendor.status === 'Open' ? 'Open Now' : vendor.status}
                        </span>
                        <button className="btn-p" onClick={() => setLiked(!liked)}>{liked ? 'Saved' : 'Save'}</button>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
                {['menu', 'photos', 'reviews', 'about'].map((tab) => (
                    <button key={tab} className={`flt-chip ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            <div className="pg-grid">
                <div className="pg-main">
                    {activeTab === 'menu' && (
                        <div className="pg-sec">
                            <div className="pg-sec-title">Menu</div>
                            <div className="menu-grid">
                                {menu.map((item, i) => (
                                    <div key={i} className="mi">
                                        <div className="mi-em">{item.emoji}</div>
                                        <div>
                                            <div className="mi-name">{item.name}</div>
                                            <div className="mi-desc">{item.desc}</div>
                                            <div className="mi-price">{item.price}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {activeTab === 'photos' && (
                        <div className="pg-sec">
                            <div className="pg-sec-title">Photos and Videos</div>
                            <div className="ph-grid">
                                {photos.map((p, i) => (
                                    <div key={i} className="ph-item" style={{ background: photoBg[i % photoBg.length] }}>
                                        {p}
                                        <div className="ph-ov">🔍</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {(activeTab === 'reviews' || activeTab === 'menu') && (
                        <div className="pg-sec">
                            <div className="pg-sec-title">Community Reviews</div>
                            {loadingReviews ? (
                                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading reviews...</div>
                            ) : reviews.length > 0 ? (
                                reviews.map((c) => (
                                    <div key={c._id} className="cmt">
                                        <div className="cmt-av" style={{ background: '#7C3AED22', color: '#7C3AED' }}>{c.userName.charAt(0).toUpperCase()}</div>
                                        <div className="cmt-body">
                                            <div className="cmt-hdr">
                                                <span className="cmt-auth">{c.userName}</span>
                                                <span className="cmt-time">{timeAgo(c.createdAt)}</span>
                                            </div>
                                            <div className="cmt-txt">{c.content}</div>
                                            <div className="cmt-acts">
                                                <button className="cmt-act" onClick={() => handleLikeReview(c._id)}>❤️ {c.likes}</button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No reviews yet. Be the first to review!</div>
                            )}
                            <div className="cmt-inp-area">
                                <div className="cmt-av" style={{ background: '#7C3AED22', color: '#7C3AED' }}>👤</div>
                                <textarea
                                    className="cmt-inp"
                                    placeholder="Share your experience..."
                                    rows="1"
                                    value={reviewText}
                                    onChange={(e) => setReviewText(e.target.value)}
                                />
                                <button
                                    className="cmt-sub"
                                    onClick={handlePostReview}
                                    disabled={postingReview || !reviewText.trim()}
                                >
                                    {postingReview ? 'Posting...' : 'Post'}
                                </button>
                            </div>
                        </div>
                    )}
                    {activeTab === 'about' && (
                        <div className="pg-sec">
                            <div className="pg-sec-title">About</div>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>{vendor.desc || vendor.description || 'This street food vendor serves delicious food with love and care. Visit to experience authentic flavors.'}</p>
                        </div>
                    )}
                </div>

                <div className="pg-sidebar">
                    <div className="ic rat-card">
                        <div className="big-rat">{vendor.rating}</div>
                        <div style={{ color: 'var(--turmeric)', fontSize: '24px', margin: '8px 0' }}>
                            {'★'.repeat(Math.floor(vendor.rating))}
                            {'☆'.repeat(5 - Math.floor(vendor.rating))}
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{vendor.reviews} reviews</div>
                        <div className="rb-wrap">
                            {[5, 4, 3, 2, 1].map((s, i) => (
                                <div key={s} className="rb-row">
                                    <span className="rb-lbl">{s}</span>
                                    <div className="rb-track"><div className="rb-fill" style={{ width: ratPcts[i] + '%' }} /></div>
                                    <span className="rb-cnt">{ratPcts[i]}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="ic">
                        <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>Vendor Info</div>
                        {[
                            ['📍', 'Location', vendor.location],
                            ['⏰', 'Hours', vendor.hours || '7AM-10PM'],
                            ['💰', 'Price', vendor.price || 'Rs.30-100'],
                            ['⭐', 'Speciality', vendor.speciality || vendor.tags[0]],
                            ['📂', 'Category', vendor.cuisine],
                        ].map((r) => (
                            <div key={r[1]} className="ir">
                                <div className="ii">{r[0]}</div>
                                <div>
                                    <div className="il">{r[1]}</div>
                                    <div className="iv">{r[2]}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="ic" style={{ padding: '16px' }}>
                        <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>📍 Get Directions</div>
                        <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${vendor.coords[0]},${vendor.coords[1]}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-s"
                            style={{ width: '100%', textAlign: 'center', display: 'block', boxSizing: 'border-box' }}
                        >
                            Open in Maps
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
