import { useEffect, useState } from "react";

// Retourne la valeur reçue après qu'elle soit restée stable pendant `delaiMs` millisecondes.
export default function useDebounce(valeur, delaiMs) {
  const [valeurStable, setValeurStable] = useState(valeur);

  useEffect(() => {
    const minuterie = setTimeout(() => setValeurStable(valeur), delaiMs);
    return () => clearTimeout(minuterie);
  }, [valeur, delaiMs]);

  return valeurStable;
}
