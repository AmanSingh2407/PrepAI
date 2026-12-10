import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ProfileSidebar from "../components/ProfileSidebar";
import { authFetch } from "../utils/api";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await authFetch('/api/v1/auth/me');
        const data = await res.json();
        if (data.success) {
          setUser(data.data);
        } else {
          console.error(data.error);
          navigate("/login");
        }
      } catch (error) {
        console.error('Failed to fetch user data:', error);
        navigate("/login");
      }
    };

    const fetchActivities = async () => {
      try {
        const res = await authFetch('/api/v1/interview/results');
        const data = await res.json();
        if (data.success) {
          setActivities(data.data.slice(0, 5)); // get top 5 recent results
        }
      } catch (error) {
        console.error('Failed to fetch activities:', error);
      }
    };

    fetchUserData();
    fetchActivities();
  }, [navigate]);

  if (!user) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-10 text-slate-900">
        <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
        <p>Loading Profile...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

        {/* LEFT PANEL */}
        <div className="sticky top-6 self-start h-full">
          <ProfileSidebar />
        </div>

        {/* RIGHT CONTENT */}
        <div className="lg:col-span-3 space-y-6">

          {/* PROFILE HEADER */}
          <div className="bg-white/75 backdrop-blur-2xl border border-white/90 shadow-[0_12px_36px_rgba(14,74,122,0.08)] rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 border border-white/90 shadow-md flex items-center justify-center overflow-hidden text-white text-2xl font-display font-bold">
                {user.image ? (
                  <img src={user.image} alt="profile" className="w-full h-full object-cover" />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-slate-900 text-xl font-bold">
                    {user.name}
                  </h2>
                  <span className="font-mono px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-50/90 text-sky-700 border border-sky-200/80">
                    {user.role}
                  </span>
                </div>
                <p className="text-slate-500 text-sm mt-1">
                  {user.college || 'Bundelkhand University'}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/edit-profile")}
              className="btn-secondary text-xs self-start sm:self-center"
            >
              Edit Profile
            </button>
          </div>

          {/* PERSONAL INFO */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/90 shadow-sm rounded-2xl p-6">
            <h3 className="text-slate-900 font-semibold mb-4">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
              <p><span className="text-slate-500">Full Name:</span> {user.name}</p>
              <p><span className="text-slate-500">DOB:</span> {user.dob || '01/01/2003'}</p>
              <p><span className="text-slate-500">Email:</span> {user.email}</p>
              <p><span className="text-slate-500">Address:</span> {user.address || 'Jhansi, Uttar Pradesh'}</p>
              <p><span className="text-slate-500">Phone:</span> {user.phone || '2642626542'}</p>
              <p><span className="text-slate-500">Department:</span> {user.department || 'Computer Science'}</p>
            </div>
          </div>

          {/* ACADEMIC */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
            <h3 className="text-slate-900 font-semibold mb-4">
              Academic Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
              <p><span className="text-slate-500">Course:</span> {user.course || 'B.Tech CSE'}</p>
              <p><span className="text-slate-500">Institute:</span> {user.college || 'Bundelkhand University'}</p>
              <p><span className="text-slate-500">Year:</span> {user.year || 'Final Year'}</p>
            </div>
          </div>

          {/* ACTIVITY */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
            <h3 className="text-slate-900 font-semibold mb-4">
              Recent Activity
            </h3>

            <ul className="text-slate-700 text-sm space-y-3">
              {activities.length > 0 ? (
                activities.map((activity, idx) => (
                  <li 
                    key={activity._id || idx} 
                    className="flex flex-col p-2.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-100 hover:shadow-md hover:-translate-y-0.5 duration-200 transition-all group"
                    onClick={() => activity._id && navigate(`/mock/result/${activity._id}`)}
                  >
                    <span className="group-hover:text-slate-900 font-medium transition-colors">• Completed {activity.mode === 'All' ? 'a comprehensive' : `a ${activity.mode}`} interview for {activity.role}</span>
                    <span className="text-xs text-slate-500 ml-3 mt-1 group-hover:text-slate-600 transition-colors">
                      Score: {activity.overallScore}% | Difficulty: {activity.difficulty}
                      {activity.createdAt && ` | Date: ${new Date(activity.createdAt).toLocaleDateString()}`}
                    </span>
                  </li>
                ))
              ) : (
                <li className="text-slate-500">No recent activity.</li>
              )}
            </ul>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Profile;
