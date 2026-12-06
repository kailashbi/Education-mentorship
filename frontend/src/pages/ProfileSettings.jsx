import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/auth';
import {
  User,
  Save,
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  Pencil,
  X,
  Star,
  Clock,
  Briefcase,
  BookOpen,
  GraduationCap,
  Linkedin,
  Github,
  Globe,
  ShieldCheck,
} from 'lucide-react';

const ProfileAvatar = ({ src, name, size = 96, borderRadius = '24px' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const initial = (name || 'U').trim().charAt(0).toUpperCase();

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius,
        background: 'var(--neon-lime)',
        border: '3px solid var(--color-border)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '900',
        fontSize: `${Math.round(size * 0.4)}px`,
        color: '#0f172a',
        flexShrink: 0,
        boxShadow: 'var(--shadow-md)',
      }}
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt={name || 'Profile'}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{initial}</span>
      )}
    </div>
  );
};

export const ProfileSettings = () => {
  const { user, refreshUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    bio: '',
    phone: '',
    // Mentor specific
    skills: '',
    experience_years: 0,
    hourly_rate: 0,
    monthly_rate: 1499,
    availability: '',
    linkedin_url: '',
    github_url: '',
    portfolio_url: '',
    demo_video_url: '',
    // Mentee specific
    interests: '',
    learning_goals: '',
    education: '',
  });

  const [profilePicture, setProfilePicture] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [demoVideo, setDemoVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        bio: user.bio || '',
        phone: user.phone || '',
        skills: user.mentor_profile?.skills || '',
        experience_years: user.mentor_profile?.experience_years || 0,
        hourly_rate: user.mentor_profile?.hourly_rate || 0,
        monthly_rate: user.mentor_profile?.monthly_rate || 1499,
        availability: user.mentor_profile?.availability || '',
        linkedin_url: user.mentor_profile?.linkedin_url || '',
        github_url: user.mentor_profile?.github_url || '',
        portfolio_url: user.mentor_profile?.portfolio_url || '',
        demo_video_url: user.mentor_profile?.demo_video_url || '',
        interests: user.mentee_profile?.interests || '',
        learning_goals: user.mentee_profile?.learning_goals || '',
        education: user.mentee_profile?.education || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (!profilePicture) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(profilePicture);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [profilePicture]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setMessage('');
      setError('');

      const submissionData = new FormData();
      Object.keys(formData).forEach((key) => {
        submissionData.append(key, formData[key]);
      });
      if (profilePicture) {
        submissionData.append('profile_picture', profilePicture);
      }
      if (demoVideo) {
        submissionData.append('demo_video', demoVideo);
      }

      await authAPI.updateProfile(submissionData);
      await refreshUser();
      setProfilePicture(null);
      setMessage('Your profile has been updated successfully!');
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const displayName =
    user?.full_name ||
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() ||
    user?.username ||
    'User';

  const avatarSrc = previewUrl || user?.profile_picture_url || null;

  const roleBadgeClass =
    user?.role === 'admin'
      ? 'badge-purple'
      : user?.role === 'mentor'
      ? 'badge-cyan'
      : 'badge-lime';

  const skillsList =
    user?.mentor_profile?.skills_list?.length > 0
      ? user.mentor_profile.skills_list
      : (user?.mentor_profile?.skills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

  const interestsList = (user?.mentee_profile?.interests || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', paddingBottom: '60px' }}>
      <div className="glass-card-static" style={{ padding: '36px' }}>
        {/* Header / Profile Identity */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '20px',
            marginBottom: '24px',
            paddingBottom: '24px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <ProfileAvatar src={avatarSrc} name={displayName} size={92} borderRadius="22px" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '900' }}>{displayName}</h1>
                <span className={`brutal-badge ${roleBadgeClass}`}>{user?.role}</span>
                {user?.role === 'mentor' && user?.mentor_profile?.approval_status === 'approved' && (
                  <span className="brutal-badge badge-lime">
                    <ShieldCheck size={13} /> Verified
                  </span>
                )}
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '4px' }}>
                @{user?.username}
              </p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '14px',
                  marginTop: '8px',
                  fontSize: '0.85rem',
                  color: '#cbd5e1',
                }}
              >
                {user?.email && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={14} /> {user.email}
                  </span>
                )}
                {user?.phone && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={14} /> {user.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {!isEditing ? (
            <button
              type="button"
              onClick={() => {
                setMessage('');
                setError('');
                setIsEditing(true);
              }}
              className="btn-brutal btn-lime"
              style={{ padding: '10px 18px', fontSize: '0.9rem' }}
            >
              <Pencil size={16} /> Edit Profile
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setProfilePicture(null);
                setError('');
                setIsEditing(false);
              }}
              className="btn-brutal btn-white"
              style={{ padding: '10px 18px', fontSize: '0.9rem' }}
            >
              <X size={16} /> Cancel
            </button>
          )}
        </div>

        {message && (
          <div
            style={{
              padding: '12px 16px',
              background: '#dcfce7',
              border: '2px solid #22c55e',
              borderRadius: '12px',
              color: '#15803d',
              fontWeight: '700',
              fontSize: '0.85rem',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <CheckCircle2 size={16} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div
            style={{
              padding: '12px 16px',
              background: '#fee2e2',
              border: '2px solid #ef4444',
              borderRadius: '12px',
              color: '#b91c1c',
              fontWeight: '700',
              fontSize: '0.85rem',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Profile View Mode */}
        {!isEditing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#94a3b8', marginBottom: '8px' }}>
                About / Bio
              </h3>
              <p style={{ color: '#e2e8f0', lineHeight: 1.6, fontSize: '0.95rem' }}>
                {user?.bio ? user.bio : 'No bio added yet.'}
              </p>
            </div>

            {/* Mentor Profile Details */}
            {user?.role === 'mentor' && user?.mentor_profile && (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '12px',
                  }}
                >
                  <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Briefcase size={13} /> Experience
                    </div>
                    <div style={{ fontSize: '1.15rem', fontWeight: '800', marginTop: '4px' }}>
                      {user.mentor_profile.experience_years} Years
                    </div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Monthly Fee</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: '800', marginTop: '4px' }}>
                      ₹{user.mentor_profile.monthly_rate || 1499}/mo
                    </div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Star size={13} /> Rating
                    </div>
                    <div style={{ fontSize: '1.15rem', fontWeight: '800', marginTop: '4px' }}>
                      {user.mentor_profile.average_rating || '5.0'} ({user.mentor_profile.total_reviews || 0})
                    </div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={13} /> Availability
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '4px' }}>
                      {user.mentor_profile.availability || 'Not specified'}
                    </div>
                  </div>
                </div>

                {skillsList.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#94a3b8', marginBottom: '10px' }}>
                      Skills
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {skillsList.map((skill, idx) => (
                        <span key={idx} className="brutal-badge badge-cyan">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(user.mentor_profile.linkedin_url ||
                  user.mentor_profile.github_url ||
                  user.mentor_profile.portfolio_url) && (
                  <div>
                    <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#94a3b8', marginBottom: '10px' }}>
                      Links
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {user.mentor_profile.linkedin_url && (
                        <a
                          href={user.mentor_profile.linkedin_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-brutal btn-white"
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                        >
                          <Linkedin size={14} /> LinkedIn
                        </a>
                      )}
                      {user.mentor_profile.github_url && (
                        <a
                          href={user.mentor_profile.github_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-brutal btn-white"
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                        >
                          <Github size={14} /> GitHub
                        </a>
                      )}
                      {user.mentor_profile.portfolio_url && (
                        <a
                          href={user.mentor_profile.portfolio_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-brutal btn-white"
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                        >
                          <Globe size={14} /> Portfolio
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Mentee Profile Details */}
            {user?.role === 'mentee' && user?.mentee_profile && (
              <>
                {user.mentee_profile.education && (
                  <div>
                    <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#94a3b8', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <GraduationCap size={15} /> Education
                    </h3>
                    <p style={{ color: '#e2e8f0', fontSize: '0.95rem' }}>{user.mentee_profile.education}</p>
                  </div>
                )}

                {interestsList.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#94a3b8', marginBottom: '10px' }}>
                      Interests
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {interestsList.map((interest, idx) => (
                        <span key={idx} className="brutal-badge badge-lime">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {user.mentee_profile.learning_goals && (
                  <div>
                    <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#94a3b8', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <BookOpen size={15} /> Learning Goals
                    </h3>
                    <p style={{ color: '#e2e8f0', lineHeight: 1.6, fontSize: '0.95rem' }}>
                      {user.mentee_profile.learning_goals}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          /* Edit Mode */
          <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>First Name</label>
                <input type="text" name="first_name" className="brutal-input" value={formData.first_name} onChange={handleChange} required />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Last Name</label>
                <input type="text" name="last_name" className="brutal-input" value={formData.last_name} onChange={handleChange} required />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Phone</label>
              <input type="text" name="phone" className="brutal-input" value={formData.phone} onChange={handleChange} placeholder="Optional phone number" />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Bio / Summary</label>
              <textarea name="bio" className="brutal-textarea" rows={3} value={formData.bio} onChange={handleChange} />
            </div>

            {/* Mentor Specific Profile Fields */}
            {user?.role === 'mentor' && (
              <>
                <div>
                  <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Skills (comma separated)</label>
                  <input type="text" name="skills" className="brutal-input" value={formData.skills} onChange={handleChange} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Monthly Fee (₹/mo)</label>
                    <input type="number" name="monthly_rate" className="brutal-input" value={formData.monthly_rate} onChange={handleChange} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Years Experience</label>
                    <input type="number" name="experience_years" className="brutal-input" value={formData.experience_years} onChange={handleChange} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Availability</label>
                  <input type="text" name="availability" className="brutal-input" value={formData.availability} onChange={handleChange} />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Update Demo Video URL</label>
                  <input type="url" name="demo_video_url" className="brutal-input" value={formData.demo_video_url} onChange={handleChange} placeholder="https://..." />
                </div>
              </>
            )}

            {/* Mentee Specific Fields */}
            {user?.role === 'mentee' && (
              <>
                <div>
                  <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Education</label>
                  <input type="text" name="education" className="brutal-input" value={formData.education} onChange={handleChange} placeholder="e.g. B.Tech Computer Science" />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Interests</label>
                  <input type="text" name="interests" className="brutal-input" value={formData.interests} onChange={handleChange} />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Learning Goals</label>
                  <textarea name="learning_goals" className="brutal-textarea" rows={2} value={formData.learning_goals} onChange={handleChange} />
                </div>
              </>
            )}

            <div>
              <label style={{ display: 'block', fontWeight: '800', fontSize: '0.85rem', marginBottom: '6px' }}>Profile Avatar</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <ProfileAvatar src={avatarSrc} name={displayName} size={56} borderRadius="14px" />
                <input
                  type="file"
                  accept="image/*"
                  className="brutal-input"
                  onChange={(e) => setProfilePicture(e.target.files[0])}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-brutal btn-lime"
              style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: '10px' }}
            >
              <Save size={16} /> {loading ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
