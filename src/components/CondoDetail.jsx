import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "../App2.css";

function CondoDetail() {
  const { id } = useParams();
  const [condo, setCondo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCondo() {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("condos")
        .select(
          `
          *,
          condo_photos (
            storage_path,
            is_cover
          )
        `,
        )
        .eq("id", id)
        .maybeSingle();

      if (error) {
        setError(error.message);
        setCondo(null);
      } else if (data) {
        const photos = (data.condo_photos ?? [])
          .filter((photo) => photo.storage_path)
          .sort((a, b) => Number(b.is_cover) - Number(a.is_cover))
          .map((photo) => ({
            ...photo,
            url: supabase.storage
              .from("condo-photos")
              .getPublicUrl(photo.storage_path).data.publicUrl,
          }));

        setCondo({ ...data, photos });
      } else {
        setCondo(null);
      }

      setLoading(false);
    }

    fetchCondo();
  }, [id]);

  if (loading) return <div className="message">Loading condo photos...</div>;
  if (error) return <div className="message">Error: {error}</div>;
  if (!condo) return <div className="message">Condo not found.</div>;

  return (
    <main className="app">
      <h1>{condo.name}</h1>
      <p className="subtitle">
        Building {condo.building ?? "—"} · Floor {condo.floor ?? "—"}
      </p>

      {condo.photos.length === 0 ? (
        <p className="message">No photos available for this condo.</p>
      ) : (
        <div className="condo-grid">
          {condo.photos.map((photo, index) => (
            <div className="condo-card" key={photo.storage_path}>
              <img
                src={photo.url}
                alt={`${condo.name} photo ${index + 1}`}
                className="condo-image"
              />
            </div>
          ))}
        </div>
      )}
      <br></br>
      <Link to="/">← Back</Link>
    </main>
  );
}

export default CondoDetail;
