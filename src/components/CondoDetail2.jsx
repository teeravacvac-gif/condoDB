import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "../App2.css";

function CondoDetail2() {
  const { id } = useParams();
  const [condos, setCondos] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCondos() {
      const { data, error } = await supabase
        .from("condos")
        .select("*, condo_photos(storage_path, is_cover)")
        .eq("id", id)
        .maybeSingle();
      if (error) {
        setError(error.message);
        return;
      }

      setCondos(data);
    }

    fetchCondos();
  }, [id]);

  if (error) return <div className="message">Error: {error}</div>;
  if (!condos) return null;

  return (

      <div>
        {condos.condo_photos.map((photo) => (
          <img
            key={photo.storage_path}
            src={supabase.storage
              .from("condo-photos")
              .getPublicUrl(photo.storage_path).data.publicUrl}
            height={200}
          />
        ))}
      </div>
  );
}

export default CondoDetail2;
