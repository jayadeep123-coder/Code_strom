import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import api, { getImageUrl } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import io from 'socket.io-client';

const StudentMarketplace = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [deals, setDeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ category: '', search: '', radius: 10000 });

    const userLng = user?.location?.coordinates?.[0];
    const userLat = user?.location?.coordinates?.[1];

    useEffect(() => {
        let isMounted = true;
        const fetchDeals = async () => {
            setLoading(true);
            try {
                // Fetch student specific deals
                const res = await api.get('/listings', {
                    params: { lat: userLat, lng: userLng, targetAudience: 'student', ...filters }
                });
                // Fetch generally discounted deals
                const discountRes = await api.get('/listings', {
                    params: { lat: userLat, lng: userLng, isDiscounted: true, ...filters }
                });

                const combined = [...res.data, ...discountRes.data];
                const uniqueDeals = Array.from(new Map(combined.map(item => [item['_id'], item])).values());

                if (isMounted) setDeals(uniqueDeals);
            } catch (err) {
                console.error("Failed to fetch marketplace deals", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchDeals();

        return () => { isMounted = false; };
    }, [userLat, userLng, filters]);

    // Socket.io Real-Time Integration (Phase 3)
    useEffect(() => {
        const token = localStorage.getItem('token');
        const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
            auth: { token }
        });

        socket.on('listing_status_update', (data) => {
            // Instantly update UI without refreshing
            setDeals(prevDeals => prevDeals.map(deal => {
                if (deal._id === data.listingId) {
                    return { ...deal, status: data.status, quantity: data.quantity };
                }
                return deal;
            }));
        });

        socket.on('new_listing', (newListing) => {
            if (newListing.targetAudience === 'student' || newListing.isDiscounted) {
                setDeals(prev => [newListing, ...prev]);
            }
        });

        return () => socket.disconnect();
    }, []);

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return (R * c).toFixed(1);
    };

    return (
        <DashboardLayout title="Campus Deals">
            {/* Search & Filters */}
            <div className="flex flex-col xl:flex-row gap-4 mb-8 items-center bg-slate-900 border border-indigo-500/20 shadow-2xl p-6 rounded-[2rem]">
                <div className="flex-1 relative w-full">
                    <input
                        type="text"
                        placeholder="Search for restaurants, cafes, or specific meals..."
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800 text-white border border-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium placeholder-slate-500"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl opacity-50">🔍</span>
                </div>

                <div className="flex flex-wrap md:flex-nowrap gap-4 w-full xl:w-auto">
                    <div className="flex-1 md:flex-none flex items-center gap-2 bg-slate-800 border border-slate-700 px-4 rounded-2xl">
                        <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Category</span>
                        <select
                            className="bg-transparent py-4 outline-none font-bold text-white pr-4 appearance-none cursor-pointer"
                            value={filters.category}
                            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                        >
                            <option value="" className="bg-slate-900">All Deals</option>
                            <option value="cooked" className="bg-slate-900">Cooked Meals</option>
                            <option value="raw" className="bg-slate-900">Raw Groceries</option>
                            <option value="packaged" className="bg-slate-900">Packaged Foods</option>
                        </select>
                    </div>

                    <div className="flex-1 md:flex-none flex items-center gap-2 bg-slate-800 border border-slate-700 px-4 rounded-2xl">
                        <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Radius</span>
                        <select
                            className="bg-transparent py-4 outline-none font-bold text-white pr-4 appearance-none cursor-pointer"
                            value={filters.radius}
                            onChange={(e) => setFilters({ ...filters, radius: parseInt(e.target.value) })}
                        >
                            <option value={2000} className="bg-slate-900">Within Campus (2km)</option>
                            <option value={5000} className="bg-slate-900">Nearby (5km)</option>
                            <option value={10000} className="bg-slate-900">City Wide (10km)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-[350px] bg-slate-800 border border-slate-700 animate-pulse rounded-[2rem]"></div>
                    ))}
                </div>
            ) : deals.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 p-16 text-center rounded-[2rem] shadow-xl">
                    <span className="text-6xl mb-6 block opacity-50">💸</span>
                    <h3 className="text-2xl font-black text-white mb-2">No active deals found.</h3>
                    <p className="text-slate-400 max-w-md mx-auto">Try expanding your search radius or check back later. Restaurants usually post surplus closer to their closing times.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {deals.map(deal => {
                        const isSoldOut = deal.status !== 'available' || deal.quantity <= 0;
                        const distance = (deal.location?.coordinates && userLat && userLng)
                            ? calculateDistance(userLat, userLng, deal.location.coordinates[1], deal.location.coordinates[0])
                            : '?';

                        return (
                            <div key={deal._id} className="relative bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden group shadow-xl flex flex-col h-full hover:border-indigo-500/30 transition-all">

                                {/* Dynamic Sold Out Overlay */}
                                {isSoldOut && (
                                    <div className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-[2px] flex items-center justify-center">
                                        <div className="bg-rose-500 text-white font-black px-6 py-2 rounded-full transform -rotate-12 border-4 border-rose-600 shadow-2xl text-xl tracking-widest uppercase">
                                            Sold Out
                                        </div>
                                    </div>
                                )}

                                <div className="h-48 relative overflow-hidden shrink-0">
                                    <img
                                        src={getImageUrl(deal.imageUrl)}
                                        alt={deal.foodName}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=Food+Image' }}
                                    />
                                    {deal.originalPrice > deal.price && (
                                        <div className="absolute top-4 left-4 bg-red-600/90 backdrop-blur-sm text-white font-black px-3 py-1.5 rounded-full text-[10px] uppercase tracking-widest shadow-lg border border-red-500">
                                            -{Math.round((1 - (deal.price / deal.originalPrice)) * 100)}% Discount
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-90"></div>
                                </div>

                                <div className="p-6 flex-1 flex flex-col justify-between -mt-16 z-10 relative">
                                    <div>
                                        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700 inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-3">
                                            {distance} km Away
                                        </div>
                                        <h4 className="text-xl font-bold text-white mb-1 leading-tight">{deal.foodName}</h4>
                                        <p className="text-slate-400 text-sm font-medium mb-4">{deal.providerId?.name}</p>
                                    </div>

                                    <div>
                                        <div className="flex justify-between items-end mb-4 bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                                            <div>
                                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Student Price</p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl font-black text-indigo-400 leading-none">₹{deal.price}</span>
                                                    {deal.originalPrice > deal.price && (
                                                        <span className="text-slate-500 line-through text-xs font-bold">₹{deal.originalPrice}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Stock</p>
                                                <span className="text-white font-bold">{deal.quantity} {deal.unit}</span>
                                            </div>
                                        </div>

                                        <button
                                            disabled={isSoldOut}
                                            onClick={() => navigate(`/student/listing/${deal._id}`)}
                                            className={`w-full font-black py-4 rounded-xl text-sm uppercase tracking-widest transition-all shadow-xl ${isSoldOut
                                                    ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700'
                                                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20 active:scale-[0.98]'
                                                }`}
                                        >
                                            {isSoldOut ? 'Deal Claimed' : 'Grab Deal'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </DashboardLayout>
    );
};

export default StudentMarketplace;
