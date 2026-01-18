import { useEffect, useState } from 'react';


const CORS_PROXY = 'https://api.allorigins.win/raw?url=';
const API_BASE = 'https://melolo-api-azure.vercel.app/api';

// Helper function untuk membuat URL dengan proxy
const getProxiedUrl = (url) => {
  return `${CORS_PROXY}${encodeURIComponent(url)}`;
};

// Helper function untuk mendapatkan URL gambar dengan proxy
const getImageUrl = (url) => {
  return `${CORS_PROXY}${encodeURIComponent(url)}`;
};

// --- STYLING ---
const styles = {
  container: { padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1200px', margin: '0 auto', backgroundColor: '#f5f5f5', minHeight: '100vh' },
  header: { background: 'linear-gradient(135deg, #e50914 0%, #b20710 100%)', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '30px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '20px', marginTop: '20px' },
  card: { border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden', textAlign: 'center', transition: 'all 0.3s', backgroundColor: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'pointer' },
  cardHover: { transform: 'translateY(-5px)', boxShadow: '0 5px 15px rgba(0,0,0,0.2)' },
  img: { width: '100%', height: '240px', objectFit: 'cover', backgroundColor: '#e0e0e0' },
  title: { fontSize: '14px', padding: '0 10px', margin: '10px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 'bold', color: '#333' },
  backBtn: { textDecoration: 'none', color: '#333', fontSize: '16px', display: 'inline-flex', alignItems: 'center', marginBottom: '20px', fontWeight: 'bold', padding: '8px 15px', backgroundColor: '#fff', borderRadius: '6px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', cursor: 'pointer', border: 'none' },
  epsBtn: { display: 'inline-block', padding: '12px 18px', margin: '5px', backgroundColor: '#fff', color: '#333', textDecoration: 'none', borderRadius: '6px', fontSize: '14px', border: '2px solid #e0e0e0', minWidth: '50px', textAlign: 'center', fontWeight: '600', transition: 'all 0.2s', cursor: 'pointer' },
  searchBox: { width: '100%', maxWidth: '500px', padding: '12px 20px', fontSize: '16px', border: '2px solid #ddd', borderRadius: '25px', outline: 'none', marginBottom: '20px', transition: 'border 0.3s' },
  tab: { display: 'inline-block', padding: '10px 25px', margin: '0 5px', backgroundColor: '#fff', color: '#333', textDecoration: 'none', borderRadius: '25px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.3s' },
  tabActive: { backgroundColor: '#e50914', color: 'white', border: '2px solid #e50914' },
  loading: { textAlign: 'center', padding: '50px', fontSize: '18px', color: '#666' },
  alert: { padding: '15px 20px', backgroundColor: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px', marginBottom: '20px', color: '#856404' }
};

// 1. HALAMAN HOME
const Home = ({ onNavigate }) => {
  const [dramas, setDramas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('latest');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);

  const fetchDramas = async (type = 'latest') => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = type === 'trending' 
        ? `${API_BASE}/melolo/trending`
        : `${API_BASE}/melolo/latest`;
      
      const url = getProxiedUrl(endpoint);
      const res = await fetch(url);
      const data = await res.json();
      
      if (data && data.books && Array.isArray(data.books)) {
        setDramas(data.books);
      } else {
        setDramas([]);
      }
    } catch (err) {
      console.error('Error fetching dramas:', err);
      setError('Gagal memuat data. Silakan coba lagi.');
      setDramas([]);
    }
    setLoading(false);
  };

  const searchDramas = async (query) => {
    if (!query.trim()) {
      fetchDramas(activeTab);
      setIsSearching(false);
      return;
    }
    
    setLoading(true);
    setIsSearching(true);
    setError(null);
    try {
      const endpoint = `${API_BASE}/melolo/search?query=${encodeURIComponent(query)}&limit=20`;
      const url = getProxiedUrl(endpoint);
      const res = await fetch(url);
      const data = await res.json();
      
      if (data && data.books && Array.isArray(data.books)) {
        setDramas(data.books);
      } else {
        setDramas([]);
      }
    } catch (err) {
      console.error('Error searching dramas:', err);
      setError('Gagal mencari drama. Silakan coba lagi.');
      setDramas([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDramas(activeTab);
  }, [activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchQuery('');
    setIsSearching(false);
  };

  const handleSearch = () => {
    searchDramas(searchQuery);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={{margin: '0 0 10px 0', fontSize: '32px', fontWeight: 'bold'}}>🎬 Melolo Drama</h1>
        <p style={{margin: 0, opacity: 0.9}}>Streaming Drama Asia Terlengkap</p>
      </div>

      {error && (
        <div style={styles.alert}>
          ⚠️ {error}
          <button 
            onClick={() => fetchDramas(activeTab)}
            style={{marginLeft: '15px', padding: '5px 15px', backgroundColor: '#856404', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold'}}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div style={{marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center'}}>
        <input 
          type="text"
          placeholder="🔍 Cari drama favorit Anda..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{...styles.searchBox, borderColor: searchQuery ? '#e50914' : '#ddd'}}
        />
        <button 
          onClick={handleSearch}
          style={{padding: '12px 30px', fontSize: '16px', backgroundColor: '#e50914', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.3s'}}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#b20710'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#e50914'}
        >
          Cari
        </button>
      </div>

      {/* Tabs */}
      {!isSearching && (
        <div style={{marginBottom: '30px'}}>
          <span 
            style={activeTab === 'latest' ? {...styles.tab, ...styles.tabActive} : styles.tab}
            onClick={() => handleTabChange('latest')}
          >
            ✨ Terbaru
          </span>
          <span 
            style={activeTab === 'trending' ? {...styles.tab, ...styles.tabActive} : styles.tab}
            onClick={() => handleTabChange('trending')}
          >
            🔥 Trending
          </span>
        </div>
      )}

      {isSearching && (
        <div style={{marginBottom: '20px'}}>
          <h3 style={{color: '#666'}}>Hasil Pencarian: "{searchQuery}"</h3>
        </div>
      )}
      
      {loading ? (
        <div style={styles.loading}>
          <div style={{fontSize: '50px', marginBottom: '10px'}}>⏳</div>
          <p>Memuat drama...</p>
        </div>
      ) : dramas.length === 0 ? (
        <div style={{textAlign: 'center', padding: '50px', backgroundColor: '#fff', borderRadius: '8px'}}>
          <div style={{fontSize: '60px', marginBottom: '20px'}}>😔</div>
          <p style={{fontSize: '18px', color: '#666'}}>Tidak ada drama ditemukan</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {dramas.map((item, idx) => (
            <DramaCard key={idx} item={item} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
};

// Component untuk card drama dengan hover effect
const DramaCard = ({ item, onNavigate }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      style={isHovered ? {...styles.card, ...styles.cardHover} : styles.card}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onNavigate('detail', item.book_id)}
    >
      <div style={{width:'100%', height:'240px', overflow:'hidden', position: 'relative', backgroundColor: '#e0e0e0'}}>
        <img 
          src={getImageUrl(item.thumb_url)} 
          alt={item.book_name} 
          style={styles.img}
          loading="lazy"
          onError={(e) => {
            // Coba alternative proxy jika gagal
            if (!e.target.dataset.retried) {
              e.target.dataset.retried = 'true';
              e.target.src = `https://wsrv.nl/?url=${encodeURIComponent(item.thumb_url)}&w=300&output=jpg`;
            } else {
              e.target.src = 'https://placehold.co/160x240?text=No+Image';
            }
          }}
        />
        {isHovered && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            ▶️ LIHAT DETAIL
          </div>
        )}
      </div>
      <h4 style={styles.title}>{item.book_name}</h4>
    </div>
  );
};

// 2. HALAMAN DETAIL
const Detail = ({ bookId, onNavigate }) => {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const endpoint = `${API_BASE}/melolo/detail/${bookId}`;
        const url = getProxiedUrl(endpoint);
        const res = await fetch(url);
        const data = await res.json();
        
        if (data && data.data && data.data.video_data) {
          setInfo(data.data.video_data);
        } else {
          setInfo(null);
          setError('Data tidak ditemukan');
        }
      } catch (err) {
        console.error('Error fetching detail:', err);
        setError('Gagal memuat detail drama');
        setInfo(null);
      }
      setLoading(false);
    };

    fetchDetail();
  }, [bookId]);

  if (loading) return (
    <div style={styles.container}>
      <div style={styles.loading}>
        <div style={{fontSize: '50px', marginBottom: '10px'}}>⏳</div>
        <p>Memuat detail drama...</p>
      </div>
    </div>
  );

  if (error || !info) return (
    <div style={styles.container}>
      <div style={{textAlign: 'center', padding: '50px', backgroundColor: '#fff', borderRadius: '8px'}}>
        <div style={{fontSize: '60px', marginBottom: '20px'}}>😔</div>
        <p style={{fontSize: '18px', color: '#666'}}>{error || 'Data tidak ditemukan'}</p>
        <button onClick={() => onNavigate('home')} style={{...styles.backBtn, display: 'inline-flex', marginTop: '20px'}}>
          ← Kembali ke Beranda
        </button>
      </div>
    </div>
  );

  const title = info.series_title || "Tanpa Judul";
  const cover = getImageUrl(info.series_cover) || "https://placehold.co/200x300?text=No+Cover";
  const synopsis = info.series_intro || "Sinopsis tidak tersedia.";
  const episodeList = info.video_list || [];

  return (
    <div style={styles.container}>
      <button onClick={() => onNavigate('home')} style={styles.backBtn}>← Kembali</button>
      
      <div style={{backgroundColor: '#fff', borderRadius: '12px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)'}}>
        <div style={{display:'flex', gap:'30px', flexWrap:'wrap', alignItems:'flex-start'}}>
          {/* Cover Image */}
          <div style={{flexShrink: 0}}>
            <img 
              src={cover} 
              alt={title} 
              style={{width:'220px', borderRadius:'8px', boxShadow:'0 4px 12px rgba(0,0,0,0.2)'}} 
              loading="lazy"
              onError={(e) => {
                if (!e.target.dataset.retried) {
                  e.target.dataset.retried = 'true';
                  e.target.src = `https://wsrv.nl/?url=${encodeURIComponent(info.series_cover)}&w=300&output=jpg`;
                } else {
                  e.target.src = 'https://placehold.co/220x330?text=No+Cover';
                }
              }}
            />
          </div>
          
          {/* Info */}
          <div style={{flex:1}}>
            <h1 style={{marginTop:0, fontSize:'32px', color: '#333', marginBottom: '15px'}}>{title}</h1>
            <div style={{lineHeight:'1.8', color:'#555', background:'#f9f9f9', padding:'20px', borderRadius:'8px', border: '1px solid #e0e0e0'}}>
              {synopsis}
            </div>
          </div>
        </div>

        {/* Episode List */}
        <div style={{marginTop: '40px'}}>
          <h3 style={{fontSize: '24px', borderBottom:'2px solid #e50914', paddingBottom:'10px', marginBottom: '20px', color: '#333'}}>
            📺 Daftar Episode ({episodeList.length})
          </h3>
          
          {episodeList.length > 0 ? (
            <div style={{display:'flex', gap:'10px', flexWrap:'wrap', maxHeight:'400px', overflowY:'auto', padding:'10px', backgroundColor: '#f9f9f9', borderRadius: '8px'}}>
              {episodeList.map((eps) => (
                <button
                  key={eps.vid} 
                  onClick={() => onNavigate('watch', eps.vid)}
                  style={styles.epsBtn}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#e50914';
                    e.target.style.color = 'white';
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#fff';
                    e.target.style.color = '#333';
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  Episode {eps.vid_index}
                </button>
              ))}
            </div>
          ) : (
            <div style={{textAlign: 'center', padding: '30px', backgroundColor: '#fff3cd', borderRadius: '8px', border: '1px solid #ffc107'}}>
              <p style={{color: '#856404', fontSize: '16px', margin: 0}}>⚠️ Belum ada episode yang tersedia</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 3. HALAMAN PLAYER
const Watch = ({ vidId, onNavigate }) => {
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchStream = async () => {
      setVideoUrl('');
      setLoading(true);
      setError(false);

      try {
        const endpoint = `${API_BASE}/melolo/stream/${vidId}`;
        const url = getProxiedUrl(endpoint);
        const res = await fetch(url);
        const data = await res.json();
        
        const streamUrl = data?.data?.main_url || data?.data?.play_url || data?.data?.url;
        
        if (streamUrl) {
          setVideoUrl(streamUrl);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching stream:', err);
        setError(true);
      }
      setLoading(false);
    };

    fetchStream();
  }, [vidId]);

  return (
    <div style={{backgroundColor:'#000', minHeight:'100vh', color:'white', display:'flex', flexDirection:'column'}}>
      {/* Header */}
      <div style={{padding:'15px 30px', borderBottom:'1px solid #333', background:'#111', display: 'flex', alignItems: 'center', gap: '20px'}}>
        <button 
          onClick={() => onNavigate('home')}
          style={{color:'#fff', backgroundColor: 'transparent', border: 'none', fontWeight:'bold', fontSize:'20px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer'}}
        >
          <span style={{fontSize: '24px'}}>🏠</span> HOME
        </button>
      </div>
      
      {/* Video Player */}
      <div style={{flex:1, display:'flex', justifyContent:'center', alignItems:'center', padding:'20px'}}>
        {loading ? (
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: '60px', marginBottom: '20px'}}>⏳</div>
            <h3>Mengambil Link Video...</h3>
          </div>
        ) : error || !videoUrl ? (
          <div style={{textAlign:'center', padding:'50px', border:'2px dashed #555', borderRadius: '12px', maxWidth: '600px'}}>
            <div style={{fontSize: '60px', marginBottom: '20px'}}>😔</div>
            <h3>Maaf, Video Tidak Ditemukan</h3>
            <p style={{color: '#aaa', marginTop: '15px'}}>Link video mungkin tidak tersedia atau sudah kedaluwarsa.</p>
            <button 
              onClick={() => onNavigate('home')}
              style={{display: 'inline-block', marginTop: '30px', padding: '12px 30px', backgroundColor: '#e50914', color: 'white', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}
            >
              ← Kembali ke Beranda
            </button>
          </div>
        ) : (
          <div style={{width:'100%', maxWidth:'1200px'}}>
            <video 
              key={videoUrl}
              width="100%" 
              height="auto" 
              controls 
              autoPlay 
              style={{boxShadow:'0 0 30px rgba(229,9,20,0.3)', borderRadius:'8px', backgroundColor: '#000'}}
            >
              <source src={videoUrl} type="application/x-mpegURL" />
              <source src={videoUrl} type="video/mp4" />
              Browser Anda tidak mendukung pemutar video ini.
            </video>
          </div>
        )}
      </div>
    </div>
  );
};

// APP COMPONENT
function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentId, setCurrentId] = useState(null);

  const handleNavigate = (page, id = null) => {
    setCurrentPage(page);
    setCurrentId(id);
    window.scrollTo(0, 0);
  };

  return (
    <>
      {currentPage === 'home' && <Home onNavigate={handleNavigate} />}
      {currentPage === 'detail' && <Detail bookId={currentId} onNavigate={handleNavigate} />}
      {currentPage === 'watch' && <Watch vidId={currentId} onNavigate={handleNavigate} />}
    </>
  );
}

export default App;