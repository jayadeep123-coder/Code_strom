import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import api, { getImageUrl } from '../api/axios';
import { useAuth } from '../context/AuthContext';

const StudentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [featuredDeals, setFeaturedDeals] = useState([]);
    const [loading, setLoading] = useState(true);

    // Mock analytics for the prototype
    const mockAnalytics = {
        co2Saved: 12.5, // kg
        moneySaved: 850, // INR/Currency
        mealsRescued: 5
    };

    const userLng = user?.location?.coordinates?.[0];
    const userLat = user?.location?.coordinates?.[1];

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                // Fetch student deals nearby
                const res = await api.get('/listings', {
                    params: { lat: userLat, lng: userLng, targetAudience: 'student', radius: 10000 }
                });

                // Also fetch globally discounted ones that might not explicitly target 'student'
                const discountRes = await api.get('/listings', {
                    params: { lat: userLat, lng: userLng, isDiscounted: true, radius: 10000 }
                });

                // Merge and dedup
                const combined = [...res.data, ...discountRes.data];
                const uniqueDeals = Array.from(new Map(combined.map(item => [item['_id'], item])).values());

                setFeaturedDeals(uniqueDeals.slice(0, 3)); // Show top 3 featured
            } catch (err) {
                console.error("Failed to fetch student deals", err);
            } finally {
                setLoading(false);
            }
        };

        fetchFeatured();
    }, [userLat, userLng]);

    return (
        <DashboardLayout title="Student Portal">
            {/* Hero Section */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white mb-8 border border-indigo-500/20 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    <div>
                        <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-xs uppercase tracking-widest mb-6 border border-indigo-500/30">
                            Premium Campus Access
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
                            Hey {user?.name?.split(' ')[0] || 'Student'},<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                                Grab today's fresh deals.
                            </span>
                        </h1>
                        <p className="text-indigo-200/80 max-w-md font-medium">
                            Save money and rescue perfectly good surplus food from local restaurants and cafes around campus.
                        </p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-3xl shrink-0 text-center w-full md:w-auto">
                        <p className="text-indigo-200 font-bold uppercase text-xs tracking-widest mb-2">Next Pick-up</p>
                        <div className="text-3xl font-black mb-1 text-white">No active claims</div>
                        <p className="text-sm text-indigo-300">Browse the marketplace to grab a deal.</p>
                        <button
                            onClick={() => navigate('/student/marketplace')}
                            className="mt-6 w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-lg shadow-indigo-500/30"
                        >
                            Open Marketplace
                        </button>
                    </div>
                </div>
            </div>

            {/* Analytics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-slate-800 border border-slate-700 p-8 rounded-[2rem] shadow-xl">
                    <p className="text-purple-400 font-bold uppercase text-xs tracking-widest mb-2">Money Saved</p>
                    <p className="text-4xl font-black text-white flex items-end gap-2">
                        ₹{mockAnalytics.moneySaved} <span className="text-sm text-slate-500 font-medium pb-1 ml-1 cursor-help" title="Based on original vs discount price">this month</span>
                    </p>
                </div>
                <div className="bg-slate-800 border border-slate-700 p-8 rounded-[2rem] shadow-xl">
                    <p className="text-emerald-400 font-bold uppercase text-xs tracking-widest mb-2">CO₂ Avoided</p>
                    <p className="text-4xl font-black text-white flex items-end gap-2">
                        {mockAnalytics.co2Saved} <span className="text-sm text-slate-500 font-medium pb-1 ml-1 cursor-help" title="Estimated emission savings">kg</span>
                    </p>
                </div>
                <div className="bg-slate-800 border border-slate-700 p-8 rounded-[2rem] shadow-xl">
                    <p className="text-blue-400 font-bold uppercase text-xs tracking-widest mb-2">Meals Rescued</p>
                    <p className="text-4xl font-black text-white flex items-end gap-2">
                        {mockAnalytics.mealsRescued} <span className="text-sm text-slate-500 font-medium pb-1 ml-1">total</span>
                    </p>
                </div>
            </div>

            {/* Featured Deals */}
            <div>
                <div className="flex justify-between items-end mb-6">
                    <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                        <span className="text-indigo-600">🔥</span> Featured Campus Drops
                    </h3>
                    <button
                        onClick={() => navigate('/student/marketplace')}
                        className="text-indigo-600 font-bold hover:text-indigo-700 text-sm"
                    >
                        View All →
                    </button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-[2rem]"></div>
                        ))}
                    </div>
                ) : featuredDeals.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-[2rem] border border-dashed border-slate-200">
                        <span className="text-4xl mb-4 block opacity-50">🍽️</span>
                        <p className="text-slate-500 font-bold">No deals dropped nearby yet.</p>
                        <p className="text-sm text-slate-400 mt-2">Check back around closing time for the best discounts!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {featuredDeals.map(deal => (
                            <div key={deal._id} onClick={() => navigate(`/student/listing/${deal._id}`)} className="bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden group cursor-pointer hover:border-indigo-500/50 transition-colors shadow-xl">
                                <div className="h-48 relative overflow-hidden">
                                    <img
                                        src={getImageUrl(deal.imageUrl)}
                                        alt={deal.foodName}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=Deal+Image' }}
                                    />
                                    <div className="absolute top-4 left-4 bg-red-500 text-white font-black px-3 py-1 rounded-full text-xs uppercase tracking-widest shadow-lg">
                                        -{Math.round((1 - (deal.price / deal.originalPrice)) * 100)}% OFF
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-80"></div>
                                    <div className="absolute bottom-4 left-4 right-4">
                                        <h4 className="text-xl font-bold text-white mb-1 leading-tight">{deal.foodName}</h4>
                                        <p className="text-slate-300 text-xs font-medium">{deal.providerId?.name}</p>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <div>
                                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Student Price</p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-2xl font-black text-indigo-400">₹{deal.price}</span>
                                                <span className="text-slate-500 line-through text-sm">₹{deal.originalPrice}</span>
                                            </div>
                                        </div>
                                        <div className="bg-slate-800 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold">
                                            {deal.quantity} Left
                                        </div>
                                    </div>
                                    <div className="w-full bg-indigo-600/20 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white text-center font-bold py-3 rounded-xl transition-colors">
                                        View Deal
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default StudentDashboard;
