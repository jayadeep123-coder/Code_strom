import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import api, { getImageUrl } from '../api/axios';

const StudentRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                // Since students use the 'ngo' request structure backwards compatibly in the DB:
                const res = await api.get('/requests/ngo');
                setRequests(res.data);
            } catch (err) {
                console.error("Failed to fetch student requests", err);
            } finally {
                setLoading(false);
            }
        };

        fetchRequests();
    }, []);

    const getStatusStyles = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
            case 'approved': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
            case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'rejected': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-slate-800 text-slate-400 border-slate-700';
        }
    };

    return (
        <DashboardLayout title="Active Claims">
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl min-h-[60vh]">
                <div className="flex justify-between items-end mb-8 border-b border-slate-800 pb-6">
                    <div>
                        <h2 className="text-3xl font-black text-white mb-2">Claim Tracking Hub</h2>
                        <p className="text-slate-400">Manage your active deal reservations and pickup schedules.</p>
                    </div>
                    <div className="bg-indigo-600/20 text-indigo-400 px-4 py-2 rounded-xl text-sm font-bold border border-indigo-500/20">
                        {requests.length} Deals Claimed
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-slate-800 border border-slate-700 animate-pulse rounded-[1.5rem]"></div>
                        ))}
                    </div>
                ) : requests.length === 0 ? (
                    <div className="text-center py-20">
                        <span className="text-6xl mb-6 block opacity-50">📦</span>
                        <h3 className="text-xl font-bold text-white mb-2">No active claims</h3>
                        <p className="text-slate-400 mb-6">You haven't grabbed any student deals yet.</p>
                        <button
                            onClick={() => navigate('/student/marketplace')}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-lg shadow-indigo-600/30"
                        >
                            Browse Deals
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {requests.map(req => (
                            <div key={req._id} className="flex flex-col md:flex-row gap-6 p-6 bg-slate-800/50 border border-slate-700/50 rounded-[1.5rem] items-start md:items-center hover:bg-slate-800 transition-colors">
                                <div className="flex gap-6 flex-1 items-center">
                                    <img
                                        src={getImageUrl(req.listingId?.imageUrl)}
                                        alt="Food"
                                        className="w-20 h-20 rounded-2xl object-cover shadow-lg shrink-0"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150' }}
                                    />
                                    <div>
                                        <div className={`inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border mb-2 ${getStatusStyles(req.status)}`}>
                                            {req.status}
                                        </div>
                                        <h4 className="text-xl font-bold text-white leading-tight">{req.listingId?.foodName || 'Unknown Deal'}</h4>
                                        <p className="text-sm text-slate-400 mt-1">Provider: <span className="text-slate-300 font-medium">{req.providerId?.name}</span></p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:flex gap-6 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t border-slate-700 md:border-0 pl-0 md:pl-6 md:border-l">
                                    <div className="text-left md:text-right">
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Quantity</p>
                                        <p className="text-lg font-black text-white">{req.requestedQuantity} <span className="text-sm font-medium text-slate-400">{req.listingId?.unit}</span></p>
                                    </div>
                                    <div className="text-left md:text-right">
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Pick-up Time</p>
                                        <p className="text-lg font-black text-white">{new Date(req.scheduledPickupTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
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

export default StudentRequests;
