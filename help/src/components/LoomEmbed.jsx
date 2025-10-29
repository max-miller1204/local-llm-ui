import React from 'react';

export function LoomEmbed({ url, title = "Loom video player" }) {
  // Extract video ID from various Loom URL formats
  const extractVideoId = (loomUrl) => {
    if (!loomUrl) return null;
    
    // Handle both share URLs and embed URLs
    // Example: https://www.loom.com/share/9753c305fd2d4e81b104c06b12afd251?sid=...
    // Example: https://www.loom.com/embed/9753c305fd2d4e81b104c06b12afd251
    const patterns = [
      /loom\.com\/share\/([a-zA-Z0-9]+)/,
      /loom\.com\/embed\/([a-zA-Z0-9]+)/
    ];
    
    for (const pattern of patterns) {
      const match = loomUrl.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    
    return null;
  };

  const videoId = extractVideoId(url);
  
  if (!videoId) {
    return (
      <div style={{ padding: '20px', background: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
        <p>Invalid Loom URL provided</p>
      </div>
    );
  }

  const embedUrl = `https://www.loom.com/embed/${videoId}`;

  return (
    <div style={{ 
      position: 'relative', 
      paddingBottom: '56.25%', // 16:9 aspect ratio
      height: 0,
      overflow: 'hidden',
      maxWidth: '100%',
      background: '#000',
      borderRadius: '8px',
      marginTop: '20px',
      marginBottom: '20px'
    }}>
      <iframe
        src={embedUrl}
        frameBorder="0"
        webkitallowfullscreen="true"
        mozallowfullscreen="true"
        allowFullScreen
        title={title}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          border: 'none'
        }}
      />
    </div>
  );
}

export default LoomEmbed;