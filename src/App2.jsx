
import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient'
import './App2.css';
import { Link } from 'react-router-dom'

function App() {
  const [condos, setCondos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCondos() {
      const { data, error } = await supabase
        .from('condos')
        .select(`
          *,
          condo_photos (
            storage_path,
            is_cover
          )
        `)
        .order('id');

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      const result = data.map(condo => {
        const photos = condo.condo_photos || [];

        // Find cover photo, otherwise use first photo
        const coverPhoto =
          photos.find(photo => photo.is_cover) ||
          photos[0];

        let imageUrl = null;

        if (coverPhoto) {
          const { data: imageData } = supabase.storage
            .from('condo-photos')
            .getPublicUrl(coverPhoto.storage_path);

          imageUrl = imageData.publicUrl;
        }

        return {
          ...condo,
          imageUrl
        };
      });

      setCondos(result);
      setLoading(false);
    }

    fetchCondos();
  }, []);

  if (loading) {
    return <div className="message">Loading condos...</div>;
  }

  if (error) {
    return <div className="message">Error: {error}</div>;
  }

  const condosByOwner = new Map();
  condos.forEach(condo => {
    const owner = condo.owner?.trim() || 'Unassigned';
    const ownerCondos = condosByOwner.get(owner) || [];
    ownerCondos.push(condo);
    condosByOwner.set(owner, ownerCondos);
  });

  return (
    <div className="app">
      

      {Array.from(condosByOwner, ([owner, ownerCondos]) => (
        <section className="owner-group" key={owner}>
          <h1 className="owner-heading">{owner}'s Condo</h1>
          <p className="owner-count">
            Total condos: {ownerCondos.length}
          </p>
          <div className="condo-grid">
            {ownerCondos.map(condo => (
              <Link to={`/condos/${condo.id}`} className="condo-card" key={condo.id}>

                {condo.imageUrl ? (
                  <img
                    src={condo.imageUrl}
                    alt={condo.name}
                    className="condo-image"
                  />
                ) : (
                  <div className="no-image">
                    No Image Available
                  </div>
                )}

                <div className="condo-info">
                  <h2>{condo.name}</h2>

                  <p>
                    <strong>Size:</strong>{' '}
                    {condo.size_sqm ?? '-'} sqm
                  </p>

                  <p>
                    <strong>Floor:</strong>{' '}
                    {condo.floor ?? '-'}
                  </p>
                </div>

              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default App;
