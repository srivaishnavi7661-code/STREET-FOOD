import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import L from 'leaflet';
import VendorProfile from './components/VendorProfile';
import {
    STATUS_CFG,
    HYDERABAD_COORDS,
    OSM_URL,
    OSM_ATTR,
    VENDORS,
    POSTS,
    MENU_ITEMS,
    COMMENTS,
    CATEGORIES,
    TRENDING_FOODS,
    SEARCH_TAGS,
    ACTIVITIES,
} from './data/constants';

// API URL - uses environment variable or defaults to relative path
const API_URL = import.meta.env.VITE_API_URL || '/api';

// ─── LEAFLET ICON FACTORY ─────────────────────────────────────────────────
function makeIcon(v) {
    const cfg = STATUS_CFG[v.status] || STATUS_CFG.Open;
    const pulse = v.status === 'Open'
        ? `<span class="sbm-pulse" style="border-color:${cfg.ring}"></span>` : '';
    const html = `<div class="sbm-root">${pulse}` +
        `<div class="sbm-pin" style="background:${cfg.pin}">` +
        `<span class="sbm-emoji">${v.emoji}</span></div>` +
        `<div class="sbm-shadow"></div></div>`;
    return L.divIcon({ html, className: '', iconSize: [44, 54], iconAnchor: [22, 54], popupAnchor: [0, -58] });
}

function makePinIcon() {
    const html = `<div class="sbm-root"><div class="sbm-pin" style="background:#FF6B00">` +
        `<span class="sbm-emoji">📍</span></div><div class="sbm-shadow"></div></div>`;
    return L.divIcon({ html, className: '', iconSize: [44, 54], iconAnchor: [22, 54] });
}

// ─── POPUP HTML ───────────────────────────────────────────────────────────
function popupHtml(v) {
    const cfg = STATUS_CFG[v.status] || STATUS_CFG.Open;
    let stars = '';
    for (let i = 0; i < Math.round(v.rating); i++) stars += '★';
    for (let i = Math.round(v.rating); i < 5; i++) stars += '☆';
    const distRow = v.distance ? `<p class="sp-dist">📍 ${v.distance} away</p>` : '';
    return `<div class="sp-body">` +
        `<div class="sp-head">` +
        `<div class="sp-emoji">${v.emoji}</div>` +
        `<div><p class="sp-name">${v.name}</p><p class="sp-cuisine">${v.cuisine}</p></div>` +
        `</div>` +
        `<div class="sp-meta">` +
        `<span class="sp-badge ${cfg.badge}"><span class="sp-dot ${cfg.dot}"></span>${v.status}</span>` +
        `<span><span class="sp-stars">${stars}</span><span class="sp-rnum">${v.rating.toFixed(1)}</span></span>` +
        `</div>` +
        distRow +
        `<div class="sp-hr"></div>` +
        `<button class="sp-cta" onclick="window._sbNav(${v.id})">View Profile →</button>` +
        `</div>`;
}

// ─── HERO MINI MAP ────────────────────────────────────────────────────────
function HeroMiniMap() {
    const elRef = useRef(null);
    const mapRef = useRef(null);

    useEffect(() => {
        if (mapRef.current) return;

        // Wait for container to have dimensions
        const initMap = () => {
            if (!elRef.current) return;
            const rect = elRef.current.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                requestAnimationFrame(initMap);
                return;
            }

            const m = L.map(elRef.current, {
                center: HYDERABAD_COORDS,
                zoom: 12,
                scrollWheelZoom: false,
                preferCanvas: true
            });
            L.tileLayer(OSM_URL, { attribution: OSM_ATTR, maxZoom: 19 }).addTo(m);
            VENDORS.forEach((v) => {
                L.marker(v.coords, { icon: makeIcon(v) }).addTo(m)
                    .bindPopup(popupHtml(v), { maxWidth: 300 });
            });
            mapRef.current = m;

            setTimeout(() => {
                if (mapRef.current) mapRef.current.invalidateSize();
            }, 100);
        };

        requestAnimationFrame(initMap);

        const handleResize = () => {
            if (mapRef.current) mapRef.current.invalidateSize();
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
        };
    }, []);

    return <div ref={elRef} style={{ width: '100%', height: '360px', display: 'block' }} />;
}

// ─── EXPLORE MAP ───────────────────────────────────────────────────────────
function ExploreMapFull({ filter, selectedId, onMarkerClick, onMapReady }) {
    const elRef = useRef(null);
    const mapRef = useRef(null);
    const mkRef = useRef({});

    useEffect(() => {
        if (mapRef.current) return;

        // Wait for the container to have dimensions
        const initMap = () => {
            if (!elRef.current) return;
            const rect = elRef.current.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                // Container has no dimensions, wait a bit more
                requestAnimationFrame(initMap);
                return;
            }

            const m = L.map(elRef.current, {
                center: HYDERABAD_COORDS,
                zoom: 13,
                preferCanvas: true // Use canvas renderer for better performance
            });
            L.tileLayer(OSM_URL, {
                attribution: OSM_ATTR,
                maxZoom: 19,
                tileSize: 256,
                updateWhenIdle: false,
                updateWhenZooming: true
            }).addTo(m);
            VENDORS.forEach((v) => {
                const mk = L.marker(v.coords, { icon: makeIcon(v) }).addTo(m)
                    .bindPopup(popupHtml(v), { maxWidth: 300 });
                mk.on('click', () => onMarkerClick(v));
                mkRef.current[v.id] = mk;
            });
            mapRef.current = m;

            // Fix grey tiles - invalidate size after map loads
            setTimeout(() => {
                if (mapRef.current) {
                    mapRef.current.invalidateSize();
                }
            }, 100);

            if (onMapReady) onMapReady(m);
        };

        // Start initialization
        requestAnimationFrame(initMap);

        return () => {
            if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
        };
    }, []);

    // Handle resize
    useEffect(() => {
        const handleResize = () => {
            if (mapRef.current) {
                mapRef.current.invalidateSize();
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (!mapRef.current) return;
        VENDORS.forEach((v) => {
            const mk = mkRef.current[v.id];
            if (!mk) return;
            const show = (filter === 'all') || (v.status.toLowerCase() === filter);
            if (show && !mapRef.current.hasLayer(mk)) mk.addTo(mapRef.current);
            if (!show && mapRef.current.hasLayer(mk)) mapRef.current.removeLayer(mk);
        });
    }, [filter]);

    useEffect(() => {
        if (!mapRef.current || !selectedId) return;
        const v = VENDORS.find((vendor) => vendor.id === selectedId);
        if (!v) return;
        mapRef.current.flyTo(v.coords, 16, { duration: 1.4, easeLinearity: 0.25 });
        const mk = mkRef.current[v.id];
        if (mk) mk.openPopup();
    }, [selectedId]);

    return <div ref={elRef} style={{ width: '100%', height: '100%', display: 'block' }} />;
}

// ─── VENDOR MINI MAP ──────────────────────────────────────────────────────
function VendorMiniMap({ vendor }) {
    const elRef = useRef(null);
    const mapRef = useRef(null);

    useEffect(() => {
        if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }

        // Wait for container to have dimensions
        const initMap = () => {
            if (!elRef.current) return;
            const rect = elRef.current.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                requestAnimationFrame(initMap);
                return;
            }

            const m = L.map(elRef.current, {
                center: vendor.coords,
                zoom: 16,
                zoomControl: false,
                dragging: false,
                scrollWheelZoom: false,
                doubleClickZoom: false,
                preferCanvas: true
            });
            L.tileLayer(OSM_URL, { attribution: OSM_ATTR, maxZoom: 19 }).addTo(m);
            L.marker(vendor.coords, { icon: makeIcon(vendor) }).addTo(m);
            mapRef.current = m;

            setTimeout(() => {
                if (mapRef.current) mapRef.current.invalidateSize();
            }, 100);
        };

        requestAnimationFrame(initMap);

        return () => {
            if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
        };
    }, [vendor.id]);

    return <div ref={elRef} style={{ width: '100%', height: '170px', display: 'block' }} />;
}

// ─── ADD VENDOR MAP ───────────────────────────────────────────────────────
function AddVendorMap({ onPin }) {
    const elRef = useRef(null);
    const mapRef = useRef(null);
    const pinRef = useRef(null);

    useEffect(() => {
        if (mapRef.current) return;

        // Wait for container to have dimensions
        const initMap = () => {
            if (!elRef.current) return;
            const rect = elRef.current.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                requestAnimationFrame(initMap);
                return;
            }

            const m = L.map(elRef.current, {
                center: HYDERABAD_COORDS,
                zoom: 13,
                preferCanvas: true
            });
            L.tileLayer(OSM_URL, { attribution: OSM_ATTR, maxZoom: 19 }).addTo(m);
            m.on('click', (e) => {
                const lat = e.latlng.lat;
                const lng = e.latlng.lng;
                if (pinRef.current) m.removeLayer(pinRef.current);
                const mk = L.marker([lat, lng], { icon: makePinIcon(), draggable: true }).addTo(m);
                mk.bindPopup(
                    `<div class="sp-body" style="min-width:180px">` +
                    `<p style="font-size:13px;font-weight:700;color:var(--text-primary);margin-bottom:4px">📍 Vendor Location</p>` +
                    `<p style="font-size:12px;color:var(--text-muted)">${lat.toFixed(5)}N, ${lng.toFixed(5)}E</p>` +
                    `<p style="font-size:11px;color:#34d399;margin-top:4px">Drag to fine-tune</p>` +
                    `</div>`,
                    { maxWidth: 220 }
                ).openPopup();
                mk.on('dragend', (ev) => {
                    const p = ev.target.getLatLng();
                    onPin({ lat: p.lat, lng: p.lng });
                });
                pinRef.current = mk;
                onPin({ lat, lng });
            });
            mapRef.current = m;

            setTimeout(() => {
                if (mapRef.current) mapRef.current.invalidateSize();
            }, 100);
        };

        requestAnimationFrame(initMap);

        const handleResize = () => {
            if (mapRef.current) mapRef.current.invalidateSize();
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
        };
    }, []);

    return <div ref={elRef} style={{ width: '100%', height: '280px', display: 'block' }} />;
}

// ─── LOCATE ME BUTTON ─────────────────────────────────────────────────────
function LocateMeBtn({ mapRef }) {
    const [locState, setLocState] = useState('idle');
    const circlesRef = useRef([]);

    const handleLocate = () => {
        if (!('geolocation' in navigator)) {
            setLocState('error');
            setTimeout(() => setLocState('idle'), 3000);
            return;
        }
        setLocState('loading');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                const acc = pos.coords.accuracy;
                const m = mapRef.current;
                if (!m) return;
                circlesRef.current.forEach((c) => m.removeLayer(c));
                const dot = L.circleMarker([lat, lng], { radius: 10, color: '#3B82F6', fillColor: '#3B82F6', fillOpacity: 0.9, weight: 3 }).addTo(m);
                const ring = L.circle([lat, lng], { radius: acc, color: '#3B82F6', fillColor: '#3B82F6', fillOpacity: 0.07, weight: 1 }).addTo(m);
                circlesRef.current = [dot, ring];
                m.flyTo([lat, lng], 16, { duration: 1.4 });
                setLocState('success');
                setTimeout(() => setLocState('idle'), 3000);
            },
            () => {
                setLocState('error');
                setTimeout(() => setLocState('idle'), 3000);
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    };

    const cfgs = {
        idle: { icon: '◎', label: 'Locate Me', cls: 'loc-idle' },
        loading: { icon: '⟳', label: 'Locating', cls: 'loc-loading' },
        success: { icon: '✓', label: 'Located', cls: 'loc-success' },
        error: { icon: '✕', label: 'Unavailable', cls: 'loc-error' },
    };

    const c = cfgs[locState] || cfgs.idle;

    return (
        <button
            className={`loc-btn ${c.cls}`}
            onClick={handleLocate}
            disabled={locState === 'loading'}
            title={c.label}
        >
            <span className={locState === 'loading' ? 'spinning' : ''}>{c.icon}</span>
            <span>{c.label}</span>
        </button>
    );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────
function NavBar({ page, setPage, dark, setDark }) {
    const navigate = useNavigate();

    const handleNavClick = (key) => {
        setPage(key);
    };

    const navItems = [
        { key: 'home', label: 'Home' },
        { key: 'explore', label: 'Explore' },
        { key: 'community', label: 'Community' },
        { key: 'add', label: 'Add Vendor' },
    ];

    return (
        <nav className="navbar">
            <div className="logo" onClick={() => { setPage('home'); navigate('/'); }}>
                <div className="logo-icon">🍜</div>
                <span className="logo-txt">Street<span>Via</span></span>
            </div>
            <div className="nav-links">
                {navItems.map((item) => (
                    <button
                        key={item.key}
                        className={`nav-link ${page === item.key ? 'active' : ''}`}
                        onClick={() => handleNavClick(item.key)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>
            <div className="nav-actions">
                <button className="theme-btn" onClick={() => setDark(!dark)} title="Toggle theme">
                    {dark ? '☀️' : '🌙'}
                </button>
            </div>
        </nav>
    );
}

// ─── LANDING PAGE ─────────────────────────────────────────────────────────
function Landing({ setPage, setVendor }) {
    const [activeTag, setActiveTag] = useState('All');
    const tags = SEARCH_TAGS;
    const filtered = activeTag === 'All' ? VENDORS : VENDORS.filter((v) => v.cuisine.toLowerCase().includes(activeTag.toLowerCase()));

    useEffect(() => {
        window._sbNav = (id) => {
            const v = VENDORS.find((vendor) => vendor.id === id);
            if (v) { setVendor(v); setPage('vendor'); }
        };
    }, []);

    const getPillClass = (status) => {
        if (status === 'Open') return 'v-open';
        if (status === 'Busy') return 'v-busy';
        return 'v-closed';
    };

    const getPillLabel = (status) => {
        if (status === 'Open') return 'Open';
        if (status === 'Busy') return 'Busy';
        return 'Closed';
    };

    return (
        <div>
            <section className="hero">
                <div className="h-bg" />
                <div className="h-grid" />
                <div className="h-content">
                    <div className="afu">
                        <div className="h-badge">500+ Vendors Discovered This Week</div>
                        <h1 className="h-title">
                            <div>Discover the</div>
                            <div className="acc">Soul of Streets</div>
                            <div>in Every Bite</div>
                        </h1>
                        <p className="h-desc">
                            Your guide to authentic street food culture. Discover hidden gems, share experiences, and celebrate the vendors who make our streets delicious.
                        </p>
                        <div className="h-actions">
                            <button className="h-btn-main" onClick={() => setPage('explore')}>Explore Street Food</button>
                            <button className="h-btn-main" onClick={() => setPage('add')}>+ Add a Vendor</button>
                        </div>
                        <div className="h-stats">
                            <div>
                                <div className="snum">2,400+</div>
                                <div className="slbl">Vendors Listed</div>
                            </div>
                            <div>
                                <div className="snum">18K+</div>
                                <div className="slbl">Reviews Shared</div>
                            </div>
                            <div>
                                <div className="snum">94K+</div>
                                <div className="slbl">Food Lovers</div>
                            </div>
                        </div>
                    </div>
                    <div className="h-visual afu2">
                        <div className="h-map-card">
                            <HeroMiniMap />
                            <div className="h-map-info">
                                <div className="vma">
                                    <div className="vma-av" style={{ background: VENDORS[0].bgColor }}>{VENDORS[0].emoji}</div>
                                    <div>
                                        <div className="vma-name">{VENDORS[0].name}</div>
                                        <div className="vma-loc">{VENDORS[0].location}</div>
                                    </div>
                                </div>
                                <div className="live-badge">Live Open</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="srch-sec">
                <div className="srch-wrap">
                    <div className="srch-lbl">Find Street Food Near You</div>
                    <div className="srch-box">
                        <input className="srch-inp" placeholder="Search for biryani, dosa, chaat..." />
                        <div className="srch-div" />
                        <input className="loc-inp" placeholder="Hyderabad, India" />
                        <button className="srch-btn">Search</button>
                    </div>
                    <div className="srch-tags">
                        {tags.map((t) => (
                            <button
                                key={t}
                                className={`stag ${activeTag === t ? 'active' : ''}`}
                                onClick={() => setActiveTag(t)}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="section">
                <div className="sec-hdr">
                    <div>
                        <h2 className="sec-title">Featured Vendors</h2>
                        <p className="sec-sub">Handpicked by our community</p>
                    </div>
                    <button className="see-all" onClick={() => setPage('explore')}>See all →</button>
                </div>
                <div className="v-grid">
                    {filtered.map((v) => (
                        <div key={v.id} className="v-card" onClick={() => { setVendor(v); setPage('vendor'); }}>
                            <div className="v-img" style={{ background: v.bgColor }}>
                                <span style={{ zIndex: 1 }}>{v.emoji}</span>
                                <div className="v-overlay" />
                                <div className={`v-pill ${getPillClass(v.status)}`}>{getPillLabel(v.status)}</div>
                            </div>
                            <div className="v-body">
                                <div className="v-name">{v.name}</div>
                                <div className="v-loc">📍 {v.location}</div>
                                <div className="v-tags">
                                    {v.tags.map((t) => (
                                        <span key={t} className="vtag">{t}</span>
                                    ))}
                                </div>
                                <div className="v-foot">
                                    <div className="v-rat">
                                        <span className="v-stars">★</span>
                                        <span className="v-rn">{v.rating}</span>
                                        <span className="v-rc">({v.reviews})</span>
                                    </div>
                                    <div className="v-dist">{v.distance}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ background: 'var(--ash)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '80px 0' }}>
                <div className="section" style={{ padding: '0 32px' }}>
                    <div className="sec-hdr">
                        <div>
                            <h2 className="sec-title">Trending Right Now</h2>
                            <p className="sec-sub">What the city is buzzing about</p>
                        </div>
                    </div>
                    <div className="tr-scroll">
                        {VENDORS.map((v, i) => (
                            <div key={v.id} className="tr-card" onClick={() => { setVendor(v); setPage('vendor'); }}>
                                <div className="tr-img" style={{ background: v.bgColor }}>
                                    {v.emoji}
                                    <div className="tr-rank">#{i + 1}</div>
                                </div>
                                <div className="tr-body">
                                    <div className="tr-name">{v.name}</div>
                                    <div className="tr-meta">
                                        <span>★ {v.rating}</span>
                                        <span className="tdot" />
                                        <span>{v.reviews} reviews</span>
                                        <span className="tdot" />
                                        <span>{v.distance}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="section" style={{ textAlign: 'center', padding: '80px 32px' }}>
                <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: '800', letterSpacing: '-1.5px', marginBottom: '16px' }}>
                    Know a Great Vendor? <span style={{ color: 'var(--saffron)' }}>Add Them!</span>
                </h2>
                <p style={{ fontSize: '16px', color: 'var(--text-muted)', margin: '0 auto 40px', maxWidth: '480px' }}>
                    Give street food vendors a real map pin and digital identity.
                </p>
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button className="h-btn-main" onClick={() => setPage('add')}>Add a Vendor Now</button>
                    <button className="h-btn-sec" onClick={() => setPage('community')}>Join Community</button>
                </div>
            </div>
        </div>
    );
}

// ─── EXPLORE PAGE ─────────────────────────────────────────────────────────
function Explore({ setPage, setVendor }) {
    const [selected, setSelected] = useState(null);
    const [filter, setFilter] = useState('all');
    const exploreMapRef = useRef(null);
    const filters = ['all', 'open', 'busy', 'closed'];
    const displayed = filter === 'all' ? VENDORS : VENDORS.filter((v) => v.status.toLowerCase() === filter);

    useEffect(() => {
        window._sbNav = (id) => {
            const v = VENDORS.find((vendor) => vendor.id === id);
            if (v) { setVendor(v); setPage('vendor'); }
        };
    }, []);

    const getPillClass = (status) => {
        if (status === 'Open') return 'v-open';
        if (status === 'Busy') return 'v-busy';
        return 'v-closed';
    };

    return (
        <div className="ex-layout">
            <div className="ex-sidebar">
                <div className="ex-sb-head">
                    <div className="ex-sb-title">Explore</div>
                    <div className="ex-sb-search">
                        <span>🔍</span>
                        <input placeholder="Search vendors..." />
                    </div>
                    <div className="flt-row">
                        {filters.map((f) => (
                            <button
                                key={f}
                                className={`flt-chip ${filter === f ? 'active' : ''}`}
                                onClick={() => { setFilter(f); setSelected(null); }}
                            >
                                {f === 'all' ? 'All' : f === 'open' ? 'Open' : f === 'closed' ? 'Closed' : 'Busy'}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="ex-sb-list">
                    {displayed.map((v) => (
                        <div
                            key={v.id}
                            className={`ex-vrow ${selected === v.id ? 'sel' : ''}`}
                            onClick={() => { setSelected(v.id); setVendor(v); }}
                        >
                            <div className="ex-vr-em" style={{ background: v.bgColor }}>{v.emoji}</div>
                            <div className="ex-vr-info">
                                <div className="ex-vr-name">{v.name}</div>
                                <div className="ex-vr-loc">📍 {v.location}</div>
                                <div className="ex-vr-meta">
                                    <span className={getPillClass(v.status)} style={{ position: 'static', fontSize: '11px', padding: '2px 8px' }}>{v.status}</span>
                                    <span style={{ fontSize: '12px', color: 'var(--turmeric)' }}>★ {v.rating}</span>
                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{v.distance}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="ex-map-wrap">
                <div className="vc-badge">
                    <span style={{ color: 'var(--saffron)' }}>🍜</span>
                    {displayed.length} vendors nearby
                </div>
                <div style={{ position: 'absolute', bottom: '44px', right: '12px', zIndex: 1000 }}>
                    <LocateMeBtn mapRef={exploreMapRef} />
                </div>
                <ExploreMapFull
                    filter={filter}
                    selectedId={selected}
                    onMarkerClick={(v) => { setSelected(v.id); setVendor(v); }}
                    onMapReady={(m) => { exploreMapRef.current = m; }}
                />
            </div>
        </div>
    );
}
// ─── ADD VENDOR PAGE ──────────────────────────────────────────────────────
function AddVendor({ setPage }) {
    const [step, setStep] = useState(1);
    const [cat, setCat] = useState(null);
    const [pin, setPin] = useState(null);
    const [done, setDone] = useState(false);
    const [formData, setFormData] = useState({
        vendorName: '',
        ownerName: '',
        description: '',
        openingTime: '07:00',
        closingTime: '22:00',
        streetAddress: '',
        landmark: '',
        area: '',
        menuItem1: '',
        menuPrice1: '',
        menuItem2: '',
        menuPrice2: '',
        menuItem3: '',
        menuPrice3: '',
        yourName: '',
        phone: '',
        notes: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    if (done) {
        return (
            <div style={{ maxWidth: '600px', margin: '0 auto', padding: '80px 32px', textAlign: 'center' }}>
                <div style={{ fontSize: '72px', marginBottom: '24px' }}>🎉</div>
                <h2 style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '12px' }}>Vendor Added!</h2>
                <p style={{ fontSize: '16px', color: 'var(--text-muted)', marginBottom: '16px' }}>Thank you! The vendor will be live after a quick review.</p>
                {pin && <p style={{ fontSize: '13px', color: 'var(--saffron)', marginBottom: '32px' }}>Pinned at {pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}</p>}
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                    <button className="h-btn-main" onClick={() => setPage('explore')}>Explore Map</button>
                    <button className="h-btn-sec" onClick={() => { setStep(1); setDone(false); setCat(null); setPin(null); }}>Add Another</button>
                </div>
            </div>
        );
    }

    return (
        <div className="av-page">
            <div className="av-hdr">
                <h1>Add a <span style={{ color: 'var(--saffron)' }}>Street Vendor</span></h1>
                <p>Give vendors a real digital identity with a map pin, menu, and reviews.</p>
            </div>
            <div className="av-steps">
                {[1, 2, 3].map((s, i) => (
                    <div key={s} className="av-step-item">
                        <div className={`av-sc ${s < step ? 'sc-done' : s === step ? 'sc-active' : 'sc-pending'}`}>
                            {s < step ? '✓' : s}
                        </div>
                        {i < 2 && <div className={`av-line ${s < step ? 'done' : ''}`} />}
                    </div>
                ))}
            </div>

            {step === 1 && (
                <div className="afi">
                    <div className="av-sec">
                        <div className="av-sec-title"><span>📝</span> Basic Information</div>
                        <div className="frow">
                            <div className="fg">
                                <label className="flbl">Vendor Name</label>
                                <input className="finp" name="vendorName" placeholder="e.g. Ramesh Dosa Corner" value={formData.vendorName} onChange={handleChange} />
                            </div>
                            <div className="fg">
                                <label className="flbl">Owner Name</label>
                                <input className="finp" name="ownerName" placeholder="e.g. Ramesh Kumar" value={formData.ownerName} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="fg">
                            <label className="flbl">Description</label>
                            <textarea className="fta" name="description" placeholder="What makes this vendor special?" value={formData.description} onChange={handleChange} />
                        </div>
                        <div className="frow">
                            <div className="fg">
                                <label className="flbl">Opening Time</label>
                                <input className="finp" type="time" name="openingTime" defaultValue="07:00" value={formData.openingTime} onChange={handleChange} />
                            </div>
                            <div className="fg">
                                <label className="flbl">Closing Time</label>
                                <input className="finp" type="time" name="closingTime" defaultValue="22:00" value={formData.closingTime} onChange={handleChange} />
                            </div>
                        </div>
                    </div>
                    <div className="av-sec">
                        <div className="av-sec-title"><span>📂</span> Category</div>
                        <div className="cat-grid">
                            {CATEGORIES.map((c) => (
                                <div key={c.name} className={`cat-item ${cat === c.name ? 'sel' : ''}`} onClick={() => setCat(c.name)}>
                                    <div className="cat-em">{c.emoji}</div>
                                    <div className="cat-nm">{c.name}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <button className="av-submit" onClick={() => setStep(2)}>Continue</button>
                </div>
            )}

            {step === 2 && (
                <div className="afi">
                    <div className="av-sec">
                        <div className="av-sec-title"><span>📍</span> Location</div>
                        <div className="fg">
                            <label className="flbl">Street Address</label>
                            <input className="finp" name="streetAddress" placeholder="e.g. Near Tank Bund, Abids" value={formData.streetAddress} onChange={handleChange} />
                        </div>
                        <div className="frow">
                            <div className="fg">
                                <label className="flbl">Landmark</label>
                                <input className="finp" name="landmark" placeholder="e.g. Near Koti Bus Stop" value={formData.landmark} onChange={handleChange} />
                            </div>
                            <div className="fg">
                                <label className="flbl">Area</label>
                                <input className="finp" name="area" placeholder="e.g. Banjara Hills" value={formData.area} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="fg">
                            <label className="flbl">Drop Pin on Map — Click to Place, Drag to Adjust</label>
                            <div className="pin-map"><AddVendorMap onPin={(p) => setPin(p)} /></div>
                            {pin
                                ? <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--saffron)' }}>Pinned at {pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}</div>
                                : <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--text-muted)' }}>Click the map to set vendor location</div>
                            }
                        </div>
                    </div>
                    <div className="av-sec">
                        <div className="av-sec-title"><span>🍽</span> Menu Items</div>
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="frow" style={{ marginBottom: '12px' }}>
                                <input className="finp" name={`menuItem${i + 1}`} placeholder={`Item ${i + 1} name`} value={formData[`menuItem${i + 1}`]} onChange={handleChange} />
                                <input className="finp" name={`menuPrice${i + 1}`} placeholder="Price (e.g. Rs.60)" value={formData[`menuPrice${i + 1}`]} onChange={handleChange} />
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <button className="btn-s" style={{ flex: 1, padding: '16px' }} onClick={() => setStep(1)}>Back</button>
                        <button className="av-submit" style={{ flex: 3 }} onClick={() => setStep(3)}>Continue</button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="afi">
                    <div className="av-sec">
                        <div className="av-sec-title"><span>📸</span> Photos and Media</div>
                        <div className="upload-zone">
                            <div style={{ fontSize: '40px', marginBottom: '16px' }}>📷</div>
                            <div style={{ fontSize: '15px', fontWeight: '500', marginBottom: '6px' }}>Upload photos of the vendor and food</div>
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>JPG, PNG, MP4 up to 50MB</div>
                        </div>
                    </div>
                    <div className="av-sec">
                        <div className="av-sec-title"><span>✅</span> Final Details</div>
                        <div className="frow">
                            <div className="fg">
                                <label className="flbl">Your Name</label>
                                <input className="finp" name="yourName" placeholder="Your name" value={formData.yourName} onChange={handleChange} />
                            </div>
                            <div className="fg">
                                <label className="flbl">Phone (optional)</label>
                                <input className="finp" name="phone" placeholder="Vendor contact" value={formData.phone} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="fg">
                            <label className="flbl">Notes</label>
                            <textarea className="fta" name="notes" placeholder="Best time to visit, parking tips..." value={formData.notes} onChange={handleChange} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <button className="btn-s" style={{ flex: 1, padding: '16px' }} onClick={() => setStep(2)}>Back</button>
                        <button className="av-submit" style={{ flex: 3 }} onClick={() => setDone(true)}>Submit Vendor</button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── COMMUNITY PAGE ───────────────────────────────────────────────────────
function Community({ setPage, setVendor }) {
    const [liked, setLiked] = useState({});
    const [filter, setFilter] = useState('latest');
    const [reviews, setReviews] = useState([]);
    const [showPostForm, setShowPostForm] = useState(false);
    const [postVendor, setPostVendor] = useState('');
    const [postName, setPostName] = useState('');
    const [postContent, setPostContent] = useState('');
    const [postRating, setPostRating] = useState(5);
    const [posting, setPosting] = useState(false);

    // Fetch reviews when filter changes
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const res = await fetch(`${API_URL}/reviews?sort=${filter}`);
                const data = await res.json();
                if (Array.isArray(data)) {
                    setReviews(data);
                }
            } catch (err) {
                console.error('Failed to fetch reviews:', err);
            }
        };
        fetchReviews();
    }, [filter]);

    const handlePost = async () => {
        if (!postVendor || !postContent) return;

        // Get vendor info for display
        const vendor = VENDORS.find(v => v.id === postVendor) || VENDORS[0];
        const displayName = postName.trim() || 'Guest';

        // Create optimistic review object
        const optimisticReview = {
            _id: 'temp-' + Date.now(),
            vendorId: postVendor,
            userName: displayName,
            content: postContent,
            rating: postRating,
            likes: 0,
            createdAt: new Date().toISOString(),
            isOptimistic: true // Flag to identify optimistic reviews
        };

        // Optimistically add to the list immediately
        setReviews(prevReviews => [optimisticReview, ...prevReviews]);

        // Close modal and reset form immediately
        setShowPostForm(false);
        setPostVendor('');
        setPostName('');
        setPostContent('');
        setPostRating(5);

        setPosting(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Content-Type': 'application/json' };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const res = await fetch(`${API_URL}/reviews`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    vendorId: postVendor,
                    content: postContent,
                    rating: postRating,
                    guestName: postName.trim() || null
                })
            });

            if (res.ok) {
                const savedReview = await res.json();
                // Replace optimistic review with saved one
                setReviews(prevReviews =>
                    prevReviews.map(r =>
                        r._id === optimisticReview._id ? savedReview : r
                    )
                );
                // Refresh to get proper timestamps from server
                const refreshRes = await fetch(`${API_URL}/reviews?sort=${filter}`);
                const refreshData = await refreshRes.json();
                if (Array.isArray(refreshData)) {
                    setReviews(refreshData);
                }
            } else {
                // API returned error - remove optimistic review
                setReviews(prevReviews =>
                    prevReviews.filter(r => r._id !== optimisticReview._id)
                );
                alert('Failed to save review. Please try again.');
            }
        } catch (err) {
            console.error('Failed to post review:', err);
            // Network error - remove optimistic review
            setReviews(prevReviews =>
                prevReviews.filter(r => r._id !== optimisticReview._id)
            );
            alert('Failed to connect to server. Please try again.');
        }
        setPosting(false);
    };

    const handleLike = async (reviewId) => {
        try {
            const res = await fetch(`${API_URL}/reviews/${reviewId}/like`, {
                method: 'POST'
            });
            if (res.ok) {
                setReviews(reviews.map(r =>
                    r._id === reviewId ? { ...r, likes: r.likes + 1 } : r
                ));
            }
        } catch (err) {
            console.error('Failed to like review:', err);
        }
    };

    const getTimeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);
        if (seconds < 60) return 'just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days}d ago`;
        return new Date(date).toLocaleDateString();
    };

    return (
        <div className="comm-page">
            <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <h1 style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '-1px' }}>Community</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>Share, discover and celebrate street food culture</p>
                </div>
                <button className="btn-p" onClick={() => setShowPostForm(true)}>+ Share Experience</button>
            </div>

            {/* Post Review Form Modal */}
            {showPostForm && (
                <div className="modal-overlay" onClick={() => setShowPostForm(false)}>
                    <div className="review-modal" onClick={e => e.stopPropagation()}>
                        <div className="review-modal-header">
                            <h3>Share Your Experience</h3>
                            <button className="review-modal-close" onClick={() => setShowPostForm(false)}>×</button>
                        </div>

                        <div className="review-modal-body">
                            <div className="review-form-group">
                                <label>Your Name (optional)</label>
                                <input
                                    type="text"
                                    value={postName}
                                    onChange={(e) => setPostName(e.target.value)}
                                    placeholder="Enter your name..."
                                />
                            </div>

                            <div className="review-form-group">
                                <label>Select Vendor</label>
                                <select
                                    value={postVendor}
                                    onChange={(e) => setPostVendor(e.target.value)}
                                >
                                    <option value="">Choose a vendor...</option>
                                    {VENDORS.map(v => (
                                        <option key={v.id} value={v.id}>{v.emoji} {v.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="review-form-group">
                                <label>Your Rating</label>
                                <div className="star-rating">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button
                                            key={star}
                                            type="button"
                                            className={`star-btn ${star <= postRating ? 'active' : ''}`}
                                            onClick={() => setPostRating(star)}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="review-form-group">
                                <label>Your Review</label>
                                <textarea
                                    value={postContent}
                                    onChange={(e) => setPostContent(e.target.value)}
                                    placeholder="Tell us about your experience..."
                                    rows={4}
                                />
                            </div>
                        </div>

                        <div className="review-modal-footer">
                            <button
                                className="btn-p"
                                onClick={handlePost}
                                disabled={posting || !postVendor || !postContent}
                            >
                                {posting ? (
                                    <span className="loading-spinner">Posting...</span>
                                ) : 'Post Review'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="comm-grid">
                <div>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                        {[
                            { key: 'latest', label: 'Latest' },
                            { key: 'trending', label: 'Trending' },
                            { key: 'top', label: 'Top Rated' }
                        ].map((f) => (
                            <button
                                key={f.key}
                                className={`flt-chip ${filter === f.key ? 'active' : ''}`}
                                onClick={() => setFilter(f.key)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                    <div className="comm-feed">
                        {reviews.length === 0 && POSTS.length > 0 ? (
                            POSTS.map((post) => {
                                const vendor = VENDORS.find(v => v.id === post.vendor) || VENDORS[0];
                                return (
                                    <div key={post.id} className="post">
                                        <div className="post-hdr">
                                            <div className="post-av" style={{ background: post.color + '22', color: post.color }}>{post.avatar}</div>
                                            <div>
                                                <div className="post-auth">{post.user}</div>
                                                <div className="post-tm">{post.time}</div>
                                            </div>
                                            <div className="post-vtag">@ {post.vendor}</div>
                                        </div>
                                        <div className="post-cnt">{post.content}</div>
                                        <div className="post-media" style={{ background: post.bgColor }}>{post.emoji}</div>
                                        <div className="post-ftr">
                                            <button
                                                className={`post-act ${liked[post.id] ? 'liked' : ''}`}
                                                onClick={() => setLiked({ ...liked, [post.id]: !liked[post.id] })}
                                            >
                                                {liked[post.id] ? '♥' : '♡'} {post.likes + (liked[post.id] ? 1 : 0)}
                                            </button>
                                            <button className="post-act">💬 {post.comments}</button>
                                            <button className="post-act">Share</button>
                                        </div>
                                    </div>
                                );
                            })
                        ) : reviews.length > 0 ? (
                            reviews.map((post) => {
                                const vendor = VENDORS.find(v => String(v.id) === String(post.vendorId)) || VENDORS[0];
                                return (
                                    <div key={post._id} className="post">
                                        <div className="post-hdr">
                                            <div className="post-av" style={{ background: vendor.bgColor, color: vendor.color || '#fff' }}>
                                                {post.userName?.charAt(0).toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <div className="post-auth">{post.userName || 'Anonymous'}</div>
                                                <div className="post-tm">{getTimeAgo(post.createdAt)}</div>
                                            </div>
                                            <div className="post-vtag">@ {vendor.name}</div>
                                            <div style={{ marginLeft: 'auto', color: 'var(--turmeric)', fontSize: '14px' }}>★ {post.rating || 5}</div>
                                        </div>
                                        <div className="post-cnt">{post.content}</div>
                                        <div className="post-media" style={{ background: vendor.bgColor }}>{vendor.emoji}</div>
                                        <div className="post-ftr">
                                            <button
                                                className={`post-act ${liked[post._id] ? 'liked' : ''}`}
                                                onClick={() => handleLike(post._id)}
                                            >
                                                {liked[post._id] ? '♥' : '♡'} {post.likes || 0}
                                            </button>
                                            <button className="post-act">💬 0</button>
                                            <button className="post-act">Share</button>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                                No reviews yet. Be the first to share!
                            </div>
                        )}
                    </div>
                </div>
                <div className="comm-sb">
                    <div className="ic">
                        <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Top Vendors This Week</div>
                        {VENDORS.slice(0, 5).map((v, i) => (
                            <div key={v.id} className="lb-item" onClick={() => { setVendor(v); setPage('vendor'); }}>
                                <div className={`lb-rank ${i === 0 ? 'lb-g' : i === 1 ? 'lb-s' : i === 2 ? 'lb-b' : ''}`}>#{i + 1}</div>
                                <div style={{ fontSize: '20px' }}>{v.emoji}</div>
                                <div className="lb-info">
                                    <div className="lb-name">{v.name}</div>
                                    <div className="lb-meta">{v.reviews} reviews</div>
                                </div>
                                <div className="lb-sc">★ {v.rating}</div>
                            </div>
                        ))}
                    </div>
                    <div className="ic">
                        <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Trending Foods</div>
                        {TRENDING_FOODS.map((food, i) => (
                            <div key={food} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: i < 5 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}>
                                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(255,107,0,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: 'var(--saffron)' }}>#{i + 1}</div>
                                <div style={{ flex: 1, fontSize: '14px', fontWeight: '500' }}>{food}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{[2340, 1890, 1567, 1234, 987, 654][i]}</div>
                            </div>
                        ))}
                    </div>
                    <div className="ic" style={{ textAlign: 'center', padding: '28px' }}>
                        <div style={{ fontSize: '36px', marginBottom: '12px' }}>🌟</div>
                        <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>Join the Community</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>Share your street food adventures with thousands of food lovers.</div>
                        <button className="btn-p" style={{ width: '100%' }}>Sign Up Free</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── USER PROFILE ─────────────────────────────────────────────────────────
function UserProfile({ setPage, setVendor }) {
    const [tab, setTab] = useState('photos');
    const photos = ['🔥', '🌟', '✨', '💫', '🎆', '🎇', '🌈', '🎊', '🎉'];
    const photoBg = ['#2D1F0E', '#1A2D1A', '#2D1A0E', '#1A1A2D', '#2D0E0E', '#1A1210', '#2D2D0E', '#0E2D2D', '#1A0E2D'];

    return (
        <div className="up-page">
            <div className="up-hero">
                <div className="up-avatar" style={{ background: 'linear-gradient(135deg,#FF6B00,#F59E0B)', color: '#fff' }}>P</div>
                <div>
                    <div className="up-name">Priya Sharma</div>
                    <div className="up-bio">Street food enthusiast from Hyderabad. Exploring one bite at a time</div>
                    <div className="up-badges">
                        <span className="up-badge ub-f">Foodie</span>
                        <span className="up-badge ub-e">Explorer</span>
                        <span className="up-badge ub-t">Top Contributor</span>
                    </div>
                </div>
                <div className="up-stats">
                    {[
                        ['47', 'Reviews'],
                        ['124', 'Photos'],
                        ['12', 'Vendors Added'],
                        ['389', 'Followers'],
                    ].map((s) => (
                        <div key={s[1]} className="up-stat">
                            <div className="up-sn">{s[0]}</div>
                            <div className="up-sl">{s[1]}</div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="up-grid">
                <div>
                    <div className="up-tabs">
                        {['photos', 'reviews', 'activity'].map((t) => (
                            <button key={t} className={`up-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                                {t.charAt(0).toUpperCase() + t.slice(1)}
                            </button>
                        ))}
                    </div>
                    {tab === 'photos' && (
                        <div className="up-phgrid">
                            {photos.map((p, i) => (
                                <div key={i} className="up-ph" style={{ background: photoBg[i], fontSize: '36px' }}>{p}</div>
                            ))}
                        </div>
                    )}
                    {tab === 'reviews' && (
                        <div>
                            {COMMENTS.map((c) => (
                                <div key={c.id} className="cmt" style={{ padding: '20px 0', borderBottom: '1px solid var(--border)' }}>
                                    <div className="cmt-av" style={{ background: c.color + '22', color: c.color }}>{c.avatar}</div>
                                    <div className="cmt-body">
                                        <div className="cmt-hdr">
                                            <span className="cmt-auth">{VENDORS[c.id % VENDORS.length].name}</span>
                                            <span style={{ color: 'var(--turmeric)', fontSize: '14px' }}>★ {4 + (c.id % 2)}</span>
                                            <span className="cmt-time">{c.time}</span>
                                        </div>
                                        <div className="cmt-txt">{c.text}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {tab === 'activity' && (
                        <div>
                            {ACTIVITIES.map((a, i) => (
                                <div key={i} className="act-item">
                                    <div className="act-icon" style={{ background: a.color }}>{a.icon}</div>
                                    <div>
                                        <div style={{ fontSize: '14px', lineHeight: '1.6' }}>{a.text}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>{a.time}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div>
                    <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Favorite Vendors</div>
                    <div className="fav-list">
                        {VENDORS.slice(0, 4).map((v) => (
                            <div key={v.id} className="fav-item" onClick={() => { setVendor(v); setPage('vendor'); }}>
                                <div className="fav-em" style={{ background: v.bgColor }}>{v.emoji}</div>
                                <div>
                                    <div style={{ fontSize: '14px', fontWeight: '600' }}>{v.name}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>★ {v.rating} · {v.location.split(',')[0]}</div>
                                </div>
                                <div style={{ marginLeft: 'auto', color: 'var(--chili)' }}>♥</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────
function AppContent() {
    const [page, setPage] = useState('home');
    const [dark, setDark] = useState(true);
    const [vendor, setVendor] = useState(null);
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);

    useEffect(() => {
        document.body.className = dark ? '' : 'lm';
    }, [dark]);

    useEffect(() => {
        // Check for stored auth
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');
        if (storedUser && storedToken) {
            setUser(JSON.parse(storedUser));
            setToken(storedToken);
        }
    }, []);

    const handleLogin = (userData, authToken) => {
        setUser(userData);
        setToken(authToken);
        setPage('home');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setToken(null);
        setPage('home');
    };

    useEffect(() => {
        window._sbNav = (id) => {
            const v = VENDORS.find((vend) => vend.id === id);
            if (v) { setVendor(v); setPage('vendor'); }
        };
    }, []);

    return (
        <div>
            <NavBar page={page} setPage={setPage} dark={dark} setDark={setDark} />
            <div className={`page ${page === 'home' ? 'active' : ''}`}>
                <Landing setPage={setPage} setVendor={setVendor} />
            </div>
            <div className={`page ${page === 'explore' ? 'active' : ''}`}>
                <Explore setPage={setPage} setVendor={setVendor} />
            </div>
            <div className={`page ${page === 'vendor' ? 'active' : ''}`}>
                <VendorProfile vendor={vendor} setPage={setPage} />
            </div>
            <div className={`page ${page === 'add' ? 'active' : ''}`}>
                <AddVendor setPage={setPage} />
            </div>
            <div className={`page ${page === 'community' ? 'active' : ''}`}>
                <Community setPage={setPage} setVendor={setVendor} />
            </div>
            <div className={`page ${page === 'profile' ? 'active' : ''}`}>
                <UserProfile setPage={setPage} setVendor={setVendor} />
            </div>
        </div>
    );
}

// ─── APP ──────────────────────────────────────────────────────────────────
export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<AppContent />} />
            </Routes>
        </BrowserRouter>
    );
}