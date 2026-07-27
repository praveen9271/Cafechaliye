import { useState } from "react";
import { FiCoffee } from "react-icons/fi";

const SafeImage = ({ alt, className = "", fetchPriority, loading, ...props }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div role="img" aria-label={`${alt} image unavailable`} className={`grid place-items-center bg-[linear-gradient(135deg,#21180d,#0b0906)] text-[#f7b928] ${className}`}>
        <FiCoffee size={32} />
      </div>
    );
  }

  return (
    <img
      {...props}
      alt={alt}
      className={className}
      decoding="async"
      fetchPriority={fetchPriority}
      loading={loading || (fetchPriority === "high" ? "eager" : "lazy")}
      onError={() => setFailed(true)}
    />
  );
};

export default SafeImage;
