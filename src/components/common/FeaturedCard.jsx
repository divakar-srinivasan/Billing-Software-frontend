const FeatureCard = ({ icon, title, desc, onClick }) => {
  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
      className="
        cursor-pointer
        bg-[#3a2719]/70
        backdrop-blur-sm
        border border-amber-500/20
        rounded-xl p-6 text-center
        shadow-lg hover:shadow-amber-900/40
        transition transform hover:-translate-y-1
        focus:outline-none focus:ring-2 focus:ring-amber-400
      "
    >
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-lg font-semibold text-[#f5f0e6]">
        {title}
      </h3>
      <p className="text-sm text-[#d6c7b2] mt-2">
        {desc}
      </p>
    </div>
  );
};

export default FeatureCard;
